
import os
import pdfplumber

pdf_folder = r"c:\Users\WIN 11\Desktop\AEC 4\ACS"
output_folder = r"c:\Users\WIN 11\Desktop\AEC 4\text_output"

# Create output folder if it doesn't exist
os.makedirs(output_folder, exist_ok=True)

pdf_files = [
    "Cahier de charge ACS.pdf",
    "ENAP_Audit_Terrain (1).pdf",
    "Industrie 4.0 recommendation.pdf",
    "Liste des équipements.pdf"
]

for pdf_file in pdf_files:
    pdf_path = os.path.join(pdf_folder, pdf_file)
    output_file = os.path.join(output_folder, pdf_file.replace('.pdf', '.txt'))
    
    print(f"Processing: {pdf_file}")
    
    try:
        with pdfplumber.open(pdf_path) as pdf, open(output_file, 'w', encoding='utf-8') as f:
            f.write(f"{'='*80}\n")
            f.write(f"DOCUMENT: {pdf_file}\n")
            f.write(f"{'='*80}\n\n")
            f.write(f"Number of pages: {len(pdf.pages)}\n\n")
            
            for i, page in enumerate(pdf.pages):
                text = page.extract_text()
                if text:
                    f.write(f"\n{'='*80}\n")
                    f.write(f"--- Page {i+1} ---\n")
                    f.write(f"{'='*80}\n\n")
                    f.write(text)
                    f.write("\n")
                    
        print(f"  -> Saved to: {output_file}")
                    
    except Exception as e:
        print(f"Error reading {pdf_file}: {e}")

print("\nDone!")
