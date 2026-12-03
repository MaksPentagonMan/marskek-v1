import { useEffect, useState } from 'react';

function App() {
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api')
      .then((r) => r.text())
      .then(setMsg)
      .catch((err) => setMsg(`бек пішов нахуй ${err}`));
  }, []);

  return <h1>marskek: {msg}</h1>;
}

export default App;
