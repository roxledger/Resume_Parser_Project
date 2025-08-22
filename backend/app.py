# backend/app.py

# --- Imports ---
import os
import spacy
from flask import Flask, request, jsonify
from flask_cors import CORS
import pdfplumber
import docx
import re

# --- Flask App Initialization ---
app =Flask(__name__)
# Enable Cross-Origin Resource Sharing to allow the frontend to communicate with the backend
CORS(app)

# --- spaCy Model Loading ---
# Load the spaCy English model. This is used for Natural Language Processing tasks.
# You'll need to download this model first by running: python -m spacy download en_core_web_sm
try:
    nlp = spacy.load('en_core_web_sm')
except OSError:
    print("Downloading spaCy model...")
    from spacy.cli import download
    download('en_core_web_sm')
    nlp = spacy.load('en_core_web_sm')

# --- Helper Functions for Text Extraction ---

def extract_text_from_pdf(file):
    """Extracts text from a PDF file."""
    text = ""
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            text += page.extract_text()
    return text

def extract_text_from_docx(file):
    """Extracts text from a DOCX file."""
    doc = docx.Document(file)
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text

# --- Helper Functions for Information Extraction ---

def extract_name(text):
    """Extracts the name from the resume text using spaCy's Named Entity Recognition."""
    doc = nlp(text)
    for ent in doc.ents:
        if ent.label_ == 'PERSON':
            return ent.text
    return None

def extract_email(text):
    """Extracts the email address from the resume text using regular expressions."""
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    match = re.search(email_pattern, text)
    return match.group(0) if match else None

def extract_phone(text):
    """Extracts the phone number from the resume text using regular expressions."""
    phone_pattern = r'(\d{3}[-\.\s]??\d{3}[-\.\s]??\d{4}|\(\d{3}\)\s*\d{3}[-\.\s]??\d{4}|\d{3}[-\.\s]??\d{4})'
    match = re.search(phone_pattern, text)
    return match.group(0) if match else None

def extract_skills(text):
    """Extracts skills from the resume text. This is a simple example and can be expanded."""
    # This is a very basic skill extraction. For a real-world application,
    # you would use a more sophisticated method, like a pre-defined list of skills
    # or a machine learning model.
    skills = [
        'Python', 'Java', 'C++', 'JavaScript', 'React', 'Node.js', 'Flask', 'Django',
        'SQL', 'MongoDB', 'AWS', 'Docker', 'Git', 'Machine Learning', 'Data Analysis'
    ]
    found_skills = []
    for skill in skills:
        if re.search(r'\b' + re.escape(skill) + r'\b', text, re.IGNORECASE):
            found_skills.append(skill)
    return found_skills

# --- Flask Routes ---

@app.route('/parse', methods=['POST'])
def parse_resume():
    """
    The main endpoint for parsing a resume. It handles file uploads,
    text extraction, and information extraction.
    """
    # Check if a file was uploaded
    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file provided'}), 400

    file = request.files['resume']
    filename = file.filename

    # Ensure a file with a name was uploaded
    if filename == '':
        return jsonify({'error': 'No selected file'}), 400

    text = ""
    # Extract text based on file type
    if filename.endswith('.pdf'):
        text = extract_text_from_pdf(file)
    elif filename.endswith('.docx'):
        text = extract_text_from_docx(file)
    else:
        return jsonify({'error': 'Unsupported file format'}), 400

    # Extract information from the text
    name = extract_name(text)
    email = extract_email(text)
    phone = extract_phone(text)
    skills = extract_skills(text)

    # Return the extracted data as JSON
    return jsonify({
        'name': name,
        'email': email,
        'phone': phone,
        'skills': skills,
        'raw_text': text
    })

# --- Main Execution ---
if __name__ == '__main__':
    # Runs the Flask app on port 5000 in debug mode
    app.run(debug=True, port=5000)