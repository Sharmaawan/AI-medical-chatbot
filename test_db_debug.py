import sqlite3
import sys

def test_database():
    try:
        print("Testing database connection...")
        conn = sqlite3.connect('vaccine_appointments.db')
        cursor = conn.cursor()

        # Check table structure
        cursor.execute("PRAGMA table_info(parents)")
        columns = cursor.fetchall()
        print(f"Parents table columns: {columns}")

        # Check existing data
        cursor.execute("SELECT COUNT(*) FROM parents")
        count = cursor.fetchone()[0]
        print(f"Total parents: {count}")

        if count > 0:
            cursor.execute("SELECT id, name, email FROM parents")
            parents = cursor.fetchall()
            print("Existing parents:")
            for parent in parents:
                print(f"  {parent}")

        # Test insert
        print("\nTesting insert...")
        test_email = "debug-test@example.com"
        cursor.execute("SELECT * FROM parents WHERE email = ?", (test_email,))
        existing = cursor.fetchone()
        print(f"Check for existing email '{test_email}': {existing}")

        if not existing:
            cursor.execute("""
                INSERT INTO parents (id, name, email, phone, address, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
            """, (f"debug-{count+1}", "Debug Test", test_email, "123-456-7890", "Test Address"))
            conn.commit()
            print("Insert successful")

            # Verify
            cursor.execute("SELECT COUNT(*) FROM parents")
            new_count = cursor.fetchone()[0]
            print(f"Total parents after insert: {new_count}")

        conn.close()
        print("Database test completed successfully")

    except Exception as e:
        print(f"Database error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    test_database()