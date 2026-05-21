#!/usr/bin/env python3
import urllib.request
import urllib.error
import json
import time
import sys
import os

def check_health(url, max_retries=5, base_delay=2):
    """
    Checks the health of the given Spring Boot actuator URL with exponential backoff.
    Returns True if healthy, False otherwise.
    """
    print(f"Starting health validation against: {url}")
    
    for attempt in range(1, max_retries + 1):
        try:
            print(f"Attempt {attempt}/{max_retries}...")
            
            # Send HTTP GET request
            req = urllib.request.Request(url, headers={'User-Agent': 'OpsPulse-HealthMonitor/1.0'})
            with urllib.request.urlopen(req, timeout=5) as response:
                
                # Check for HTTP 200 OK
                if response.getcode() == 200:
                    data = json.loads(response.read().decode('utf-8'))
                    
                    # Validate Spring Boot Actuator 'UP' status
                    if data.get('status') == 'UP':
                        print("SUCCESS: Service is UP and healthy!")
                        return True
                    else:
                        print(f"WARNING: Service returned 200 but status is '{data.get('status')}'.")
                else:
                    print(f"WARNING: Service returned unexpected HTTP {response.getcode()}.")
                    
        except urllib.error.URLError as e:
            print(f"ERROR: Failed to connect to service. Reason: {e.reason}")
        except json.JSONDecodeError:
            print("ERROR: Invalid JSON response received. Expected Actuator format.")
        except Exception as e:
            print(f"ERROR: Unexpected error occurred: {e}")

        # Exponential backoff
        if attempt < max_retries:
            delay = base_delay * (2 ** (attempt - 1))
            print(f"Container startup delay detected. Retrying in {delay} seconds...\n")
            time.sleep(delay)

    print("\nFAILURE: Maximum retries reached. Service did not report healthy.")
    return False

if __name__ == "__main__":
    # Fetch TARGET_URL from environment, fallback to localhost 8080
    target_url = os.environ.get('TARGET_URL', 'http://localhost:8080/actuator/health')
    
    # Run the validation
    is_healthy = check_health(target_url)
    
    # Exit 0 on success, Exit 1 on failure to block the pipeline
    if is_healthy:
        sys.exit(0)
    else:
        sys.exit(1)
