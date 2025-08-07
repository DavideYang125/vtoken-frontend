// src/App.tsx
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ConnectWallet } from './components/ConnectWallet';
import { TokenInfo } from './components/TokenInfo';
import { ClaimButton } from './components/ClaimButton';
import { WithdrawForm } from './components/WithdrawForm';
import './styles.css';

function App() {
  return (
    <div className="app">
      <header>
        <h1>VSampleToken (VST) DApp</h1>
        <ConnectWallet />
      </header>
      
      <main>
        <TokenInfo />
        <ClaimButton />
        <WithdrawForm />
      </main>
      
      <ToastContainer position="bottom-right" />
    </div>
  );
}

export default App;