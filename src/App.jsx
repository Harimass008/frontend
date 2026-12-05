import react from 'react';
import { Route, Routes } from 'react-router-dom';
// import './App.css';
import User from './components/User';
import Home, { Cursor } from './components/Home';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <div>
      <Cursor />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user" element={<User />} />
        <Route path ="/dashboard" element ={<Dashboard/>}/>
      </Routes>
    </div>
  );
}

export default App;