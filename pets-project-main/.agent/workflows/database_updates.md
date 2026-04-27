---
description: Tracking Database Changes
---

Whenever you need to alter the database schema or data (e.g., adding tables, modifying columns, adding seeds), follow these steps:

1. **Create a SQL file**: Generate a new `.sql` file containing the necessary ALTER, CREATE, or UPDATE statements.
2. **Naming Convention**: Use a sequential prefix if possible (e.g., `013_new_migration.sql`) to keep them ordered.
3. **Save Location**: Always save these files in the `database_updates` folder in the root directory.
4. **Execution**: If you have access to run the SQL, do so, but the primary requirement is to persist the change script in `database_updates`.
