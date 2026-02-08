import requests
import sys
import json
from datetime import datetime, timedelta

class ProjectManagementAPITester:
    def __init__(self, base_url="https://timeline-keeper.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_project_id = None
        self.test_task_id = None
        self.test_milestone_id = None
        self.test_agenda_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.content else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_user_data = {
            "name": "Test User",
            "email": f"test_{datetime.now().strftime('%H%M%S')}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   User ID: {self.user_id}")
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        # First register a user
        test_user_data = {
            "name": "Login Test User",
            "email": f"login_{datetime.now().strftime('%H%M%S')}@example.com",
            "password": "LoginPass123!"
        }
        
        # Register
        success, reg_response = self.run_test(
            "User Registration for Login Test",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if not success:
            return False
            
        # Now test login
        login_data = {
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            # Update token for subsequent tests
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_theme_operations(self):
        """Test theme get and update operations"""
        # Get theme
        success, theme_data = self.run_test(
            "Get Theme Preferences",
            "GET",
            "theme",
            200
        )
        
        if not success:
            return False
            
        # Update theme
        theme_update = {
            "primary_color": "#A1E3CB",
            "border_radius": 16,
            "font_heading": "Inter"
        }
        
        success, updated_theme = self.run_test(
            "Update Theme Preferences",
            "PUT",
            "theme",
            200,
            data=theme_update
        )
        
        return success

    def test_project_crud(self):
        """Test project CRUD operations"""
        # Create project
        project_data = {
            "name": "Test Project",
            "description": "A test project for API testing",
            "status": "active",
            "start_date": "2024-01-01",
            "end_date": "2024-12-31",
            "color": "#BAE6FD"
        }
        
        success, response = self.run_test(
            "Create Project",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if not success:
            return False
            
        self.test_project_id = response['id']
        print(f"   Project ID: {self.test_project_id}")
        
        # Get all projects
        success, projects = self.run_test(
            "Get All Projects",
            "GET",
            "projects",
            200
        )
        
        if not success:
            return False
            
        # Get specific project
        success, project = self.run_test(
            "Get Specific Project",
            "GET",
            f"projects/{self.test_project_id}",
            200
        )
        
        if not success:
            return False
            
        # Update project
        update_data = {
            "name": "Updated Test Project",
            "description": "Updated description",
            "status": "on-hold",
            "start_date": "2024-02-01",
            "end_date": "2024-11-30",
            "color": "#FDE68A"
        }
        
        success, updated_project = self.run_test(
            "Update Project",
            "PUT",
            f"projects/{self.test_project_id}",
            200,
            data=update_data
        )
        
        return success

    def test_task_crud(self):
        """Test task CRUD operations"""
        if not self.test_project_id:
            print("❌ No project ID available for task testing")
            return False
            
        # Create task
        task_data = {
            "project_id": self.test_project_id,
            "title": "Test Task",
            "description": "A test task for API testing",
            "status": "todo",
            "priority": "high",
            "due_date": "2024-06-15",
            "tags": ["testing", "api", "backend"]
        }
        
        success, response = self.run_test(
            "Create Task",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        
        if not success:
            return False
            
        self.test_task_id = response['id']
        print(f"   Task ID: {self.test_task_id}")
        
        # Get all tasks
        success, tasks = self.run_test(
            "Get All Tasks",
            "GET",
            "tasks",
            200
        )
        
        if not success:
            return False
            
        # Get tasks for specific project
        success, project_tasks = self.run_test(
            "Get Project Tasks",
            "GET",
            "tasks",
            200,
            params={"project_id": self.test_project_id}
        )
        
        if not success:
            return False
            
        # Update task
        update_data = {
            "project_id": self.test_project_id,
            "title": "Updated Test Task",
            "description": "Updated task description",
            "status": "in-progress",
            "priority": "medium",
            "due_date": "2024-07-15",
            "tags": ["updated", "testing"]
        }
        
        success, updated_task = self.run_test(
            "Update Task",
            "PUT",
            f"tasks/{self.test_task_id}",
            200,
            data=update_data
        )
        
        return success

    def test_milestone_crud(self):
        """Test milestone CRUD operations"""
        if not self.test_project_id:
            print("❌ No project ID available for milestone testing")
            return False
            
        # Create milestone
        milestone_data = {
            "project_id": self.test_project_id,
            "title": "Test Milestone",
            "description": "A test milestone for API testing",
            "date": "2024-08-15",
            "color": "#A1E3CB"
        }
        
        success, response = self.run_test(
            "Create Milestone",
            "POST",
            "milestones",
            200,
            data=milestone_data
        )
        
        if not success:
            return False
            
        self.test_milestone_id = response['id']
        print(f"   Milestone ID: {self.test_milestone_id}")
        
        # Get all milestones
        success, milestones = self.run_test(
            "Get All Milestones",
            "GET",
            "milestones",
            200
        )
        
        if not success:
            return False
            
        # Get milestones for specific project
        success, project_milestones = self.run_test(
            "Get Project Milestones",
            "GET",
            "milestones",
            200,
            params={"project_id": self.test_project_id}
        )
        
        return success

    def test_agenda_crud(self):
        """Test agenda CRUD operations"""
        if not self.test_project_id:
            print("❌ No project ID available for agenda testing")
            return False
            
        # Create agenda
        agenda_data = {
            "project_id": self.test_project_id,
            "title": "Test Meeting",
            "description": "A test meeting for API testing",
            "scheduled_date": "2024-09-15",
            "scheduled_time": "14:30",
            "type": "meeting"
        }
        
        success, response = self.run_test(
            "Create Agenda Item",
            "POST",
            "agendas",
            200,
            data=agenda_data
        )
        
        if not success:
            return False
            
        self.test_agenda_id = response['id']
        print(f"   Agenda ID: {self.test_agenda_id}")
        
        # Get all agendas
        success, agendas = self.run_test(
            "Get All Agendas",
            "GET",
            "agendas",
            200
        )
        
        if not success:
            return False
            
        # Get agendas for specific project
        success, project_agendas = self.run_test(
            "Get Project Agendas",
            "GET",
            "agendas",
            200,
            params={"project_id": self.test_project_id}
        )
        
        return success

    def test_delete_operations(self):
        """Test delete operations"""
        success_count = 0
        
        # Delete agenda
        if self.test_agenda_id:
            success, _ = self.run_test(
                "Delete Agenda Item",
                "DELETE",
                f"agendas/{self.test_agenda_id}",
                200
            )
            if success:
                success_count += 1
        
        # Delete milestone
        if self.test_milestone_id:
            success, _ = self.run_test(
                "Delete Milestone",
                "DELETE",
                f"milestones/{self.test_milestone_id}",
                200
            )
            if success:
                success_count += 1
        
        # Delete task
        if self.test_task_id:
            success, _ = self.run_test(
                "Delete Task",
                "DELETE",
                f"tasks/{self.test_task_id}",
                200
            )
            if success:
                success_count += 1
        
        # Delete project (should cascade delete related items)
        if self.test_project_id:
            success, _ = self.run_test(
                "Delete Project",
                "DELETE",
                f"projects/{self.test_project_id}",
                200
            )
            if success:
                success_count += 1
        
        return success_count >= 3  # At least 3 deletes should succeed

def main():
    print("🚀 Starting Project Management API Tests")
    print("=" * 50)
    
    tester = ProjectManagementAPITester()
    
    # Test sequence
    test_sequence = [
        ("User Registration", tester.test_user_registration),
        ("User Login", tester.test_user_login),
        ("Theme Operations", tester.test_theme_operations),
        ("Project CRUD", tester.test_project_crud),
        ("Task CRUD", tester.test_task_crud),
        ("Milestone CRUD", tester.test_milestone_crud),
        ("Agenda CRUD", tester.test_agenda_crud),
        ("Delete Operations", tester.test_delete_operations)
    ]
    
    failed_tests = []
    
    for test_name, test_func in test_sequence:
        print(f"\n📋 Running {test_name} Tests...")
        try:
            if not test_func():
                failed_tests.append(test_name)
                print(f"❌ {test_name} tests failed")
            else:
                print(f"✅ {test_name} tests passed")
        except Exception as e:
            failed_tests.append(test_name)
            print(f"❌ {test_name} tests failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed Test Categories: {', '.join(failed_tests)}")
        return 1
    else:
        print(f"\n🎉 All test categories passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())