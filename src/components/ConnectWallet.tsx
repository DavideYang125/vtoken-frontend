// src/components/ConnectWallet.tsx
import { useTokenContract } from '../hooks/useTokenContract';

export function ConnectWallet() {
  const { account } = useTokenContract();
  
  return (
    <div className="wallet-info">
      {account ? (
        <p>Connected: {`${account.substring(0, 6)}...${account.substring(account.length - 4)}`}</p>
      ) : (
        <p>Please connect your wallet (e.g. MetaMask)</p>
      )}
    </div>
  );
}