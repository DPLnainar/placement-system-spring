import os
import re

directory = r"c:\Users\ganes\OneDrive\Desktop\Placement spring\backend\src\main\java\com\placementos\api\controller"

files_to_patch = [
    "UserController.java",
    "StudentProfileController.java",
    "SuperAdminController.java",
    "ModeratorManagementController.java",
    "ModeratorController.java",
    "JobController.java",
    "DepartmentController.java",
    "CompanyController.java",
    "CollegeManagementController.java",
    "AuthenticationController.java",
    "ApplicationReviewController.java",
    "ApplicationController.java",
    "AdminSettingsController.java",
    "AdminController.java"
]

def patch_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # check if already patched or doesn't have Slf4j
    if "private static final Logger log" in content:
        print(f"Skipping {filepath} - already has manual logger")
        return

    if "@Slf4j" not in content:
        print(f"Skipping {filepath} - no @Slf4j annotation found")
        return

    print(f"Patching {filepath}...")

    # 1. Remove @Slf4j
    content = content.replace("@Slf4j", "// @Slf4j")

    # 2. Add Imports if missing
    imports_to_add = "import org.slf4j.Logger;\nimport org.slf4j.LoggerFactory;\n"
    if "import org.slf4j.Logger;" not in content:
         # Find last import and append
         last_import_match = re.search(r"import .*;(?![\s\S]*import .*;)", content)
         if last_import_match:
             end_pos = last_import_match.end()
             content = content[:end_pos] + "\n" + imports_to_add + content[end_pos:]
         else:
             # fallback: add after package declaration
             package_match = re.search(r"package .*;", content)
             if package_match:
                 end_pos = package_match.end()
                 content = content[:end_pos] + "\n\n" + imports_to_add + content[end_pos:]

    # 3. Add Logger Field
    # Find class declaration: public class ClassName {
    class_match = re.search(r"public class (\w+)(?:.*)?\{", content)
    if class_match:
        class_name = class_match.group(1)
        logger_line = f"\n    private static final Logger log = LoggerFactory.getLogger({class_name}.class);\n"
        
        # Insert after the class declaration line
        insert_pos = class_match.end()
        content = content[:insert_pos] + logger_line + content[insert_pos:]

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Successfully patched {filepath}")

for filename in files_to_patch:
    full_path = os.path.join(directory, filename)
    if os.path.exists(full_path):
        try:
            patch_file(full_path)
        except Exception as e:
            print(f"Failed to patch {filename}: {e}")
    else:
        print(f"File not found: {full_path}")
