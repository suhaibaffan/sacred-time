import React from 'react';
import { SacredTimeWidget } from '@sacred-time/web';

function App() {
  return (
    <div>
      <h1>Islamic Calendar Widget</h1>
      
      {/* Basic usage */}
      <SacredTimeWidget
        autoDetectLocation={true}
        onDateChange={(date) => console.log('Date:', date)}
      />

      {/* Custom location */}
      <SacredTimeWidget
        location={{ latitude: 24.7136, longitude: 46.6753 }}
        autoDetectLocation={false}
        className="my-custom-widget"
      />

      {/* With backend */}
      <SacredTimeWidget
        backendUrl="http://localhost:3000"
        autoDetectLocation={true}
      />
    </div>
  );
}

export default App;

