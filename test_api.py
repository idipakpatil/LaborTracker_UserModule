import requests
import json
import sys

BASE_URL = "http://localhost:5000/api"

def test_registration():
    """Test user registration"""
    payload = {
        "fullName": "John Doe",
        "email": "johndoe@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=payload)
        data = response.json()
        print("✓ Registration Test:")
        print(json.dumps(data, indent=2))
        return data.get('token') if data.get('success') else None
    except Exception as e:
        print("✗ Registration Test Failed:", str(e))
        return None

def test_login():
    """Test user login"""
    payload = {
        "email": "johndoe@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=payload)
        data = response.json()
        print("\n✓ Login Test:")
        print(json.dumps(data, indent=2))
        return data.get('token') if data.get('success') else None
    except Exception as e:
        print("✗ Login Test Failed:", str(e))
        return None

def test_profile(token):
    """Test get profile"""
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
        data = response.json()
        print("\n✓ Profile Test:")
        print(json.dumps(data, indent=2))
    except Exception as e:
        print("✗ Profile Test Failed:", str(e))

def test_mark_attendance(token):
    """Test marking attendance"""
    from datetime import datetime
    
    payload = {
        "date": datetime.now().isoformat(),
        "status": "Full Day",
        "note": "Test attendance"
    }
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.post(f"{BASE_URL}/attendance/mark", json=payload, headers=headers)
        data = response.json()
        print("\n✓ Mark Attendance Test:")
        print(json.dumps(data, indent=2))
    except Exception as e:
        print("✗ Mark Attendance Test Failed:", str(e))

def test_summary(token):
    """Test get summary"""
    from datetime import datetime
    
    now = datetime.now()
    year = now.year
    month = now.month
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/attendance/summary/{year}/{month}", headers=headers)
        data = response.json()
        print("\n✓ Summary Test:")
        print(json.dumps(data, indent=2))
    except Exception as e:
        print("✗ Summary Test Failed:", str(e))

if __name__ == "__main__":
    print("=" * 50)
    print("LaborTrack - API Test Suite")
    print("=" * 50)
    
    # Test registration
    token = test_registration()
    
    if not token:
        # Try login if registration failed (user might already exist)
        print("\nTrying login with existing user...")
        token = test_login()
    
    if token:
        print(f"\n✓ Token obtained: {token[:20]}...")
        test_profile(token)
        test_mark_attendance(token)
        test_summary(token)
    else:
        print("\n✗ Could not obtain authentication token")
        sys.exit(1)
    
    print("\n" + "=" * 50)
    print("All tests completed!")
    print("=" * 50)
