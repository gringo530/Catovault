#!/usr/bin/env python3

import requests
import sys
import json
import os
import time
from datetime import datetime
from typing import Dict, Any

class ArtistCatalogVaultAPITester:
    def __init__(self, base_url="https://music-vault-140.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_track_id = None
        self.session = requests.Session()

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, 
                 data=None, files=None, headers=None, timeout=30) -> tuple[bool, dict]:
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        
        # Prepare headers
        request_headers = {'Content-Type': 'application/json'}
        if self.token:
            request_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            request_headers.update(headers)

        # Remove content-type for file uploads
        if files:
            request_headers.pop('Content-Type', None)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        print(f"   Expected Status: {expected_status}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=request_headers, timeout=timeout)
            elif method == 'POST':
                if files:
                    response = self.session.post(url, files=files, data=data, headers=request_headers, timeout=timeout)
                else:
                    response = self.session.post(url, json=data, headers=request_headers, timeout=timeout)
            elif method == 'PUT':
                response = self.session.put(url, json=data, headers=request_headers, timeout=timeout)
            elif method == 'DELETE':
                response = self.session.delete(url, headers=request_headers, timeout=timeout)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")

            print(f"   Actual Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - {name}")
            else:
                print(f"❌ FAILED - {name}")
                print(f"   Response: {response.text[:200]}...")

            try:
                response_data = response.json() if response.text else {}
            except json.JSONDecodeError:
                response_data = {"raw_response": response.text}

            return success, response_data

        except requests.exceptions.RequestException as e:
            print(f"❌ FAILED - {name} - Request Error: {str(e)}")
            return False, {"error": str(e)}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_register_user(self):
        """Test user registration"""
        timestamp = int(time.time())
        email = f"testuser{timestamp}@wyse.com"
        
        success, response = self.run_test(
            "User Registration",
            "POST", 
            "auth/register",
            200,
            data={
                "email": email,
                "password": "WyseGuy2024!",
                "name": "Test User",
                "role": "artist"
            }
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   ✓ User registered with ID: {self.user_id}")
            print(f"   ✓ Token received: {self.token[:20]}...")
        
        return success

    def test_login_user(self):
        """Test user login with provided credentials"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login", 
            200,
            data={
                "email": "testuser@wyse.com",
                "password": "WyseGuy2024!"
            }
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   ✓ Login successful with ID: {self.user_id}")
            print(f"   ✓ Token received: {self.token[:20]}...")
        
        return success

    def test_get_current_user(self):
        """Test getting current user info"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        if success:
            print(f"   ✓ User info: {response.get('name')} ({response.get('email')})")
        
        return success

    def test_get_track_stats(self):
        """Test getting track statistics"""
        success, response = self.run_test(
            "Get Track Stats",
            "GET",
            "tracks/stats",
            200
        )
        
        if success:
            stats = response
            print(f"   ✓ Total tracks: {stats.get('total_tracks', 0)}")
            print(f"   ✓ Total albums: {stats.get('total_albums', 0)}")
            print(f"   ✓ Total genres: {stats.get('total_genres', 0)}")
        
        return success

    def test_create_track(self):
        """Test creating a new track"""
        track_data = {
            "title": "Test Track",
            "artist_name": "Test Artist", 
            "featured_artists": "Featured Artist",
            "release_date": "2024-01-01",
            "genre": "Hip-Hop",
            "album": "Test Album",
            "tags": ["test", "music"],
            "metadata": {
                "isrc": "USRC17607839",
                "producer_credits": "Produced by Test Producer",
                "songwriter_credits": "Written by Test Writer",
                "ownership_splits": "50/50 split",
                "duration": "3:45",
                "bpm": 120,
                "key": "C major"
            }
        }
        
        success, response = self.run_test(
            "Create Track",
            "POST",
            "tracks",
            200,
            data=track_data
        )
        
        if success:
            self.created_track_id = response.get('id')
            print(f"   ✓ Track created with ID: {self.created_track_id}")
        
        return success

    def test_get_tracks(self):
        """Test getting tracks list"""
        success, response = self.run_test(
            "Get Tracks List",
            "GET",
            "tracks",
            200
        )
        
        if success:
            tracks_count = len(response)
            print(f"   ✓ Retrieved {tracks_count} tracks")
        
        return success

    def test_get_track_by_id(self):
        """Test getting specific track by ID"""
        if not self.created_track_id:
            print("❌ SKIPPED - No track ID available")
            return False
        
        success, response = self.run_test(
            "Get Track by ID",
            "GET",
            f"tracks/{self.created_track_id}",
            200
        )
        
        if success:
            print(f"   ✓ Retrieved track: {response.get('title')}")
        
        return success

    def test_update_track(self):
        """Test updating track metadata"""
        if not self.created_track_id:
            print("❌ SKIPPED - No track ID available")
            return False
        
        update_data = {
            "title": "Updated Test Track",
            "genre": "R&B",
            "tags": ["updated", "test"]
        }
        
        success, response = self.run_test(
            "Update Track",
            "PUT",
            f"tracks/{self.created_track_id}",
            200,
            data=update_data
        )
        
        if success:
            print(f"   ✓ Track updated: {response.get('title')}")
        
        return success

    def test_search_tracks(self):
        """Test track search functionality"""
        success, response = self.run_test(
            "Search Tracks",
            "GET",
            "tracks?search=Test&genre=Hip-Hop&sort_by=created_at&sort_order=desc",
            200
        )
        
        if success:
            tracks_count = len(response)
            print(f"   ✓ Search returned {tracks_count} tracks")
        
        return success

    def test_get_genres(self):
        """Test getting available genres"""
        success, response = self.run_test(
            "Get Genres",
            "GET",
            "genres",
            200
        )
        
        if success:
            genres = response.get('genres', [])
            print(f"   ✓ Available genres: {len(genres)}")
        
        return success

    def test_get_albums(self):
        """Test getting available albums"""
        success, response = self.run_test(
            "Get Albums",
            "GET",
            "albums",
            200
        )
        
        if success:
            albums = response.get('albums', [])
            print(f"   ✓ Available albums: {len(albums)}")
        
        return success

    def test_export_csv(self):
        """Test CSV export functionality"""
        success, response_data = self.run_test(
            "Export CSV",
            "GET",
            "export/csv",
            200
        )
        
        if success:
            print("   ✓ CSV export successful")
        
        return success

    def test_profile_update(self):
        """Test profile update functionality"""
        update_data = {
            "name": "Updated Test User",
            "role": "manager"
        }
        
        success, response = self.run_test(
            "Update Profile",
            "PUT",
            "auth/profile",
            200,
            data=update_data
        )
        
        if success:
            print(f"   ✓ Profile updated: {response.get('name')}")
        
        return success

    def test_delete_track(self):
        """Test track deletion (should be last)"""
        if not self.created_track_id:
            print("❌ SKIPPED - No track ID available")
            return False
        
        success, response = self.run_test(
            "Delete Track",
            "DELETE",
            f"tracks/{self.created_track_id}",
            200
        )
        
        if success:
            print("   ✓ Track deleted successfully")
        
        return success

    def run_comprehensive_test_suite(self):
        """Run all tests in sequence"""
        print("=" * 80)
        print("🎵 ARTIST CATALOG VAULT - API TESTING SUITE")
        print("=" * 80)
        print(f"Testing API at: {self.base_url}")
        print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)

        # Test sequence
        test_methods = [
            self.test_root_endpoint,
            self.test_register_user,
            self.test_get_current_user,
            self.test_get_track_stats,
            self.test_create_track,
            self.test_get_tracks,
            self.test_get_track_by_id,
            self.test_update_track,
            self.test_search_tracks,
            self.test_get_genres,
            self.test_get_albums,
            self.test_export_csv,
            self.test_profile_update,
            self.test_delete_track,
        ]

        failed_tests = []
        
        for test_method in test_methods:
            try:
                success = test_method()
                if not success:
                    failed_tests.append(test_method.__name__)
            except Exception as e:
                print(f"❌ EXCEPTION in {test_method.__name__}: {str(e)}")
                failed_tests.append(test_method.__name__)
            
            # Small delay between tests
            time.sleep(0.5)

        print("\n" + "=" * 80)
        print("📊 TEST RESULTS SUMMARY")
        print("=" * 80)
        print(f"Total Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"   - {test}")
        
        print(f"\nCompleted at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)
        
        return self.tests_passed == self.tests_run


def main():
    """Main test execution"""
    tester = ArtistCatalogVaultAPITester()
    
    try:
        success = tester.run_comprehensive_test_suite()
        exit_code = 0 if success else 1
    except KeyboardInterrupt:
        print("\n\n⚡ Testing interrupted by user")
        exit_code = 130
    except Exception as e:
        print(f"\n\n💥 Critical error during testing: {str(e)}")
        exit_code = 1
    
    return exit_code


if __name__ == "__main__":
    sys.exit(main())