// frontend/src/App.js

import React, { useState } from 'react';
import axios from 'axios';

function App() {
  // State variables to hold the parsed data, the selected file, and loading status
  const [parsedData, setParsedData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle file selection from the input
  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // Handle the form submission
  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file first!');
      return;
    }

    // Set loading state and clear previous data/errors
    setLoading(true);
    setParsedData(null);
    setError(null);

    // Create a FormData object to send the file to the backend
    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      // Make a POST request to the Flask backend
      const response = await axios.post('http://localhost:5000/parse', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      // Set the parsed data in the state
      setParsedData(response.data);
    } catch (err) {
      // Set an error message if the request fails
      setError('An error occurred while parsing the resume.');
      console.error(err);
    } finally {
      // Reset the loading state
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center font-sans">
      <div className="w-full max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">AI Resume Parser</h1>
          <div className="flex flex-col items-center">
            {/* File Input */}
            <div className="w-full max-w-md mb-6">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Upload your resume (PDF or DOCX)
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                accept=".pdf,.docx"
              />
            </div>
            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={loading}
              className="bg-blue-600 text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 disabled:bg-gray-400 transition duration-300"
            >
              {loading ? 'Parsing...' : 'Parse Resume'}
            </button>
          </div>

          {/* Display Error */}
          {error && (
            <div className="mt-8 p-4 bg-red-100 text-red-700 rounded-lg text-center">
              {error}
            </div>
          )}

          {/* Display Parsed Data */}
          {parsedData && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Parsed Information</h2>
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700">Name</h3>
                    <p className="text-gray-600">{parsedData.name || 'Not found'}</p>
                  </div>
                  {/* Email */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700">Email</h3>
                    <p className="text-gray-600">{parsedData.email || 'Not found'}</p>
                  </div>
                  {/* Phone */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700">Phone</h3>
                    <p className="text-gray-600">{parsedData.phone || 'Not found'}</p>
                  </div>
                  {/* Skills */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700">Skills</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {parsedData.skills && parsedData.skills.length > 0 ? (
                        parsedData.skills.map((skill, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-600">No skills found</p>
                      )}
                    </div>
                  </div>
                </div>
                {/* Raw Text */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-700">Raw Text</h3>
                  <textarea
                    readOnly
                    value={parsedData.raw_text}
                    className="w-full h-64 mt-2 p-2 border border-gray-300 rounded-md bg-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;