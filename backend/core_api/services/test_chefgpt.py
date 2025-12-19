# test_chefgpt.py
import os
import sys
import django

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'your_project.settings')
django.setup()

from core_api.services.chefgpt_service import ChefGPTFree

def test_basic_functionality():
    """Test the model with various inputs"""
    chef = ChefGPTFree()
    
    # Test cases
    test_cases = [
        "What can I use instead of eggs?",
        "I need a substitute for milk in pancakes",
        "How to replace butter in cookies",
        "What can I use if I'm out of flour?",
        "chicken recipe with tomatoes and garlic"
    ]
    
    print("🧪 Testing ChefGPTFree Model\n" + "="*50)
    
    for i, question in enumerate(test_cases, 1):
        print(f"\n🔹 Test {i}: '{question}'")
        print("-" * 30)
        
        try:
            response, cached = chef.get_substitution(question)
            print(f"Cached: {cached}")
            print(f"Response length: {len(response)} chars")
            print(f"Preview:\n{response[:300]}...\n")
        except Exception as e:
            print(f"❌ Error: {e}")

def test_ollama_connection():
    """Test if Ollama is responding"""
    chef = ChefGPTFree()
    print("\n🔌 Testing Ollama Connection...")
    
    try:
        # Simple test query
        response, cached = chef.get_substitution("test egg substitute")
        
        if "Offline" in response or "taking a break" in response:
            print("❌ Ollama appears to be offline")
            print("Response indicates fallback mode")
        else:
            print("✅ Ollama connection successful")
            print(f"Got response: {response[:100]}...")
            
    except Exception as e:
        print(f"❌ Connection failed: {e}")

def test_cache():
    """Test caching functionality"""
    chef = ChefGPTFree()
    print("\n💾 Testing Cache...")
    
    # First call
    response1, cached1 = chef.get_substitution("egg substitute")
    print(f"First call - Cached: {cached1}")
    
    # Second call (should be cached)
    response2, cached2 = chef.get_substitution("egg substitute")
    print(f"Second call - Cached: {cached2}")
    
    # Different query (should not be cached)
    response3, cached3 = chef.get_substitution("milk substitute")
    print(f"Different query - Cached: {cached3}")

def test_recipe_recommendation():
    """Test recipe recommendations"""
    chef = ChefGPTFree()
    print("\n🍳 Testing Recipe Recommendations...")
    
    ingredients = ["chicken", "tomatoes", "garlic", "onion"]
    
    try:
        response = chef.get_recipe_recommendation(
            ingredients=ingredients,
            cuisine="Italian",
            diet=None
        )
        print(f"Got recommendation:\n{response}")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("🚀 Starting ChefGPT Tests\n")
    
    # Run all tests
    test_basic_functionality()
    test_ollama_connection()
    test_cache()
    test_recipe_recommendation()
    
    print("\n✅ All tests completed!")