import { Redirect } from 'expo-router';
import React from 'react';

// This component is the entry point of the app.
// Its only purpose is to redirect the user to the correct starting screen.
// The auth logic in `_layout.tsx` will then take over to decide if the user
// should see the main app or the login screen.
const StartPage = () => {
  // Redirect to the lobby. The auth guard in the layout will handle
  // redirecting to /login if the user is not authenticated.
  return <Redirect href="/(tabs)/lobby" />;
};

export default StartPage;
