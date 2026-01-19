import React, { useState, useEffect, useRef } from 'react';
import { KanbanBoard } from './features/KanbanBoard';
import { LoginScreen } from './features/LoginScreen';
import { LogOut, Download, Upload } from 'lucide-react'; // Added Upload icon
import { importTasks } from './api/axios'; // Import the new API function

function App() {
  const [user, setUser] = useState<any>(null);
  const [triggerExport, setTriggerExport] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // To force board reload after import
  
  // Ref for the hidden file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTriggerExport(0); // <--- ADD THIS LINE (Resets the "Click" memory)
  };

  // --- NEW: Handle File Import ---
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    
    reader.onload = async (e) => {
      let tasks;
      
      // STEP 1: Check the File (Is it valid JSON?)
      try {
        const json = e.target?.result as string;
        tasks = JSON.parse(json);
        if (!Array.isArray(tasks)) throw new Error("File is not a list");
      } catch (parseErr) {
        alert("❌ FILE ERROR: The file is corrupted. Please delete it and export a new one.");
        if (fileInputRef.current) fileInputRef.current.value = '';
        return; // Stop here
      }

      // STEP 2: Check the Server (Did the database accept it?)
      if (confirm(`Ready to import ${tasks.length} tasks?`)) {
        try {
            await importTasks(tasks);
            alert("✅ Import successful!");
            setRefreshTrigger(prev => prev + 1);
        } catch (serverErr: any) {
            console.error("Full Error Object:", serverErr);
            
            // This pulls the REAL error message from the Server
            const backendMessage = serverErr.response?.data?.error || serverErr.message;
            alert(`❌ SERVER REJECTED IMPORT:\n\n${backendMessage}`);
        }
      }

      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.readAsText(file);
  };

  if (!user) return <LoginScreen onLoginSuccess={setUser} />;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-gray-900">
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
            <span className="text-white font-bold text-lg">K</span>
          </div>
          <h1 className="text-xl font-bold text-gray-800">
            Kanban Pro <span className="text-gray-400 font-normal ml-2">| {user.name}</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".json"
                className="hidden"
            />

            {/* Import Button */}
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-gray-600 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium border border-gray-200"
            >
              <Upload className="w-4 h-4" />
              Import
            </button>

            {/* Export Button */}
            <button 
              onClick={() => setTriggerExport(prev => prev + 1)}
              className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Export
            </button>

            <div className="h-6 w-px bg-gray-200 mx-2"></div>

            <button onClick={handleLogout} className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors text-sm font-medium">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden p-8">
        {/* Pass refreshTrigger to force reload */}
        <KanbanBoard exportTrigger={triggerExport} refreshTrigger={refreshTrigger} />
      </main>
    </div>
  );
}
export default App;