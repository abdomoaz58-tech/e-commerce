import os
import re

components = [
    "src/app/frontend/home/home.component.ts",
    "src/app/frontend/shared/header/header.component.ts",
    "src/app/frontend/frontend.component.ts",
    "src/app/frontend/products/products.component.ts",
    "src/app/frontend/product-details/product-details.component.ts",
    "src/app/frontend/login/login.component.ts",
    "src/app/dashboard/home/home.component.ts",
    "src/app/dashboard/users-list/users-list.component.ts"
]

for file_path in components:
    full_path = os.path.join("/home/montaser/NTI/frontent_yousth_store", file_path)
    with open(full_path, 'r') as f:
        content = f.read()
    
    basename = os.path.basename(file_path).replace('.ts', '')
    
    # regex to match template: `...`
    content = re.sub(r'template:\s*`[\s\S]*?`,\s*', f"templateUrl: './{basename}.html',\n  ", content)
    
    # regex to match styles: [`...`]
    if "frontend.component.ts" not in file_path:
        content = re.sub(r'styles:\s*\[\s*`[\s\S]*?`\s*\]\n?', f"styleUrl: './{basename}.css'\n", content)
    else:
        # frontend component doesn't have styles, remove trailing comma from templateUrl if it's the last item
        content = re.sub(r"templateUrl: '\./frontend\.component\.html',\s*\}", f"templateUrl: './frontend.component.html'\n}}", content)
        
    with open(full_path, 'w') as f:
        f.write(content)

print("Done")
