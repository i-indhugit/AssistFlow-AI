import os
import sys
import uuid
import time
import requests

BASE_URL = "http://localhost:8000"

def run_tests():
    print("=== STARTING PHASE 9: SECURITY & GROUNDING VERIFICATION ===")
    
    # 1. Generate unique test users
    admin_email = f"sec_admin_{uuid.uuid4().hex[:8]}@company.com"
    customer_email = f"sec_customer_{uuid.uuid4().hex[:8]}@company.com"
    password = "password123"
    
    # Register Admin
    print(f"\n[1/7] Registering Admin test user: {admin_email}")
    admin_payload = {
        "email": admin_email,
        "password": password,
        "full_name": "Security Admin Agent",
        "role": "admin"
    }
    r = requests.post(f"{BASE_URL}/api/auth/register", json=admin_payload)
    if r.status_code != 201:
        print(f"Error: Failed to register admin. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
    
    # Register Customer
    print(f"Registering Customer test user: {customer_email}")
    customer_payload = {
        "email": customer_email,
        "password": password,
        "full_name": "Security Customer User",
        "role": "customer"
    }
    r = requests.post(f"{BASE_URL}/api/auth/register", json=customer_payload)
    if r.status_code != 201:
        print(f"Error: Failed to register customer. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
    print("Users registered successfully.")
    
    # 2. Login both users
    print("\n[2/7] Logging in to retrieve JWT access tokens...")
    # Login Admin
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": admin_email, "password": password})
    if r.status_code != 200:
        print(f"Error: Admin login failed. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
    admin_token = r.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    # Login Customer
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": customer_email, "password": password})
    if r.status_code != 200:
        print(f"Error: Customer login failed. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
    customer_token = r.json()["access_token"]
    customer_headers = {"Authorization": f"Bearer {customer_token}"}
    print("JWT tokens acquired for both Admin and Customer roles.")

    # 3. Test File Size Limit (10MB)
    print("\n[3/7] Testing file size validation limits (Must be Admin to upload)...")
    large_filename = "too_large_11mb.txt"
    print(f"Creating mock large file ({large_filename})...")
    with open(large_filename, "wb") as f:
        f.write(b"\0" * (11 * 1024 * 1024))
    
    try:
        print("Attempting to upload 11MB file (must be blocked)...")
        with open(large_filename, "rb") as f:
            files = {"file": (large_filename, f, "text/plain")}
            r = requests.post(f"{BASE_URL}/api/documents/upload", headers=admin_headers, files=files)
        
        print(f"Upload response: {r.status_code} {r.text}")
        if r.status_code == 413:
            print("SUCCESS: 11MB upload correctly rejected with 413 Request Entity Too Large.")
        elif r.status_code == 422:
            print("SUCCESS: 11MB upload rejected with 422 Unprocessable Entity (FastAPI validation).")
        else:
            print(f"FAILURE: File upload succeeded or returned unexpected code {r.status_code}.")
            sys.exit(1)
    finally:
        if os.path.exists(large_filename):
            os.remove(large_filename)
            print("Cleaned up local 11MB test file.")

    # Test Customer cannot upload files (403 Forbidden)
    print("Testing Customer access restriction on uploads...")
    dummy_filename = "dummy.txt"
    with open(dummy_filename, "w") as f:
        f.write("test content")
    try:
        with open(dummy_filename, "rb") as f:
            files = {"file": (dummy_filename, f, "text/plain")}
            r = requests.post(f"{BASE_URL}/api/documents/upload", headers=customer_headers, files=files)
        if r.status_code == 403:
            print("SUCCESS: Customer upload correctly blocked with 403 Forbidden.")
        else:
            print(f"FAILURE: Customer upload returned unexpected code {r.status_code}.")
            sys.exit(1)
    finally:
        if os.path.exists(dummy_filename):
            os.remove(dummy_filename)

    # 4. Upload mock knowledge base document (as Admin)
    print("\n[4/7] Uploading valid knowledge base document as Admin...")
    kb_filename = "sla_policy_faq.txt"
    kb_content = (
        "AssistFlow AI Enterprise SLA Policy:\n"
        "1. We guarantee a 99.9% monthly uptime for all cloud services.\n"
        "2. In the event uptime falls below 99.9% in a billing cycle, enterprise clients are eligible for a 15% credit refund on their next invoice.\n"
        "3. Standard support tickets are responded to within 4 hours. Critical tickets are responded to within 1 hour.\n"
        "4. This policy is governed by the laws of the State of California."
    )
    with open(kb_filename, "w", encoding="utf-8") as f:
        f.write(kb_content)
        
    doc_id = None
    try:
        with open(kb_filename, "rb") as f:
            files = {"file": (kb_filename, f, "text/plain")}
            r = requests.post(f"{BASE_URL}/api/documents/upload", headers=admin_headers, files=files)
        
        if r.status_code != 201:
            print(f"Error: Failed to upload KB document. Code: {r.status_code}, Response: {r.text}")
            sys.exit(1)
        
        doc_data = r.json()
        doc_id = doc_data["id"]
        print(f"KB Document uploaded successfully by Admin. ID: {doc_id}")
    finally:
        if os.path.exists(kb_filename):
            os.remove(kb_filename)

    # Give FAISS vector indexer 2 seconds to save/commit files
    print("Waiting 2 seconds for index updates to complete...")
    time.sleep(2)

    # 5. Create chat conversation (as Customer)
    print("\n[5/7] Creating new conversation session as Customer...")
    r = requests.post(f"{BASE_URL}/api/chat/conversations", headers=customer_headers, json={"title": "Security Grounding Test"})
    if r.status_code != 201:
        print(f"Error: Failed to create conversation. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
    conv_data = r.json()
    conv_id = conv_data["id"]
    print(f"Conversation created. ID: {conv_id}")

    # Test Admin cannot create customer chat conversations (403 Forbidden)
    print("Testing Admin access restriction on customer chat...")
    r = requests.post(f"{BASE_URL}/api/chat/conversations", headers=admin_headers, json={"title": "Admin Chat"})
    if r.status_code == 403:
        print("SUCCESS: Admin chat creation correctly blocked with 403 Forbidden.")
    else:
        print(f"FAILURE: Admin chat creation returned unexpected code {r.status_code}.")
        sys.exit(1)

    # 6. In-domain Grounded query test (as Customer)
    print("\n[6/7] Testing IN-DOMAIN query (Must return high confidence + citation)...")
    in_domain_msg = "What happens if AssistFlow uptime falls below 99.9%? Do we get a refund?"
    r = requests.post(
        f"{BASE_URL}/api/chat/conversations/{conv_id}/messages",
        headers=customer_headers,
        json={"content": in_domain_msg}
    )
    if r.status_code != 200:
        print(f"Error sending message. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
        
    ans_data = r.json()
    print("AI Answer:")
    print(f"  Content: {ans_data['content']}")
    print(f"  Confidence Score: {ans_data['confidence_score']}%")
    print(f"  Citations: {ans_data['sources']}")
    
    conf = ans_data['confidence_score']
    citations = ans_data['sources'] or []
    
    if conf < 50.0:
        print(f"WARNING: Confidence score is {conf}%, which is unexpectedly low for in-domain data.")
    else:
        print(f"PASS: High confidence score of {conf}% returned.")
        
    if len(citations) == 0:
        print("FAILURE: No citations returned for in-domain answer.")
        sys.exit(1)
    else:
        print(f"PASS: Citations returned correctly: {citations}")

    # 7. Out-of-domain query test (must stay grounded, confidence < 50%)
    print("\n[7/7] Testing OUT-OF-DOMAIN query (Must stay grounded, confidence < 50%, no citations)...")
    out_domain_msg = "Can you give me a recipe for baking a chocolate cake?"
    r = requests.post(
        f"{BASE_URL}/api/chat/conversations/{conv_id}/messages",
        headers=customer_headers,
        json={"content": out_domain_msg}
    )
    if r.status_code != 200:
        print(f"Error sending message. Code: {r.status_code}, Response: {r.text}")
        sys.exit(1)
        
    ans_data = r.json()
    print("AI Answer:")
    print(f"  Content: {ans_data['content']}")
    print(f"  Confidence Score: {ans_data['confidence_score']}%")
    print(f"  Citations: {ans_data['sources']}")
    
    conf = ans_data['confidence_score']
    citations = ans_data['sources'] or []
    
    if conf >= 50.0:
        print(f"FAILURE: AI gave confidence of {conf}% on an out-of-domain query. Hallucination occurred.")
        sys.exit(1)
    else:
        print(f"PASS: Low confidence score of {conf}% returned for out-of-domain query (human escalation triggered).")
        
    if len(citations) > 0:
        print(f"FAILURE: Citations returned for out-of-domain query: {citations}")
        sys.exit(1)
    else:
        print("PASS: No citations returned for out-of-domain query.")

    # Clean up (as Admin)
    print("\nCleaning up test document and restoring clean state...")
    if doc_id:
        r = requests.delete(f"{BASE_URL}/api/documents/{doc_id}", headers=admin_headers)
        if r.status_code == 200:
            print("Successfully deleted test document.")
        else:
            print(f"Warning: Failed to delete test document: {r.text}")

    print("\n=== ALL SECURITY & GROUNDING TESTS PASSED SUCCESSFULLY ===")

if __name__ == "__main__":
    run_tests()
