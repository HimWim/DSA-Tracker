import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../hooks/useAuth';

const ProfileManager = ({ userProfile }) => {
  const { user } = useAuth();
  const [handle, setHandle] = useState(userProfile?.codeforcesHandle || '');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    if (!user) {
      setMessage('You must be logged in.');
      return;
    }
    setIsLoading(true);
    setMessage('');
    try {
      // The path should be `/artifacts/{appId}/public/data/users/{userId}`
      // Assuming your firestoreService already handles this path structure correctly.
      // If not, you might need to adjust this path.
      const appId = typeof __app_id !== 'undefined' ? __app_id : 'dsa-tracker-app';
      const userDocRef = doc(db, `/artifacts/${appId}/public/data/users`, user.uid);

      await updateDoc(userDocRef, {
        codeforcesHandle: handle.trim(),
      });
      setMessage('Handle saved successfully!');
    } catch (error) {
      console.error('Error saving handle:', error);
      setMessage('Failed to save handle. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg mt-8">
      <h3 className="text-xl font-bold text-cyan-400 mb-4">Link Your Profiles</h3>
      <div className="space-y-4">
        <div>
          <label htmlFor="codeforces" className="block text-sm font-medium text-gray-300 mb-1">
            Codeforces Handle
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              id="codeforces"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="flex-grow px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="e.g., tourist"
            />
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="py-2 px-4 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg transition disabled:bg-cyan-400"
            >
              {isLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
        {message && <p className="text-sm text-center text-gray-400 mt-3">{message}</p>}
      </div>
    </div>
  );
};

export default ProfileManager;