// src/hooks/useTokenContract.ts
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import VSampleToken from '../contracts/VSampleToken.json';

const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS;


type ClaimStatus = {
  canClaim: boolean;
  availableToday: number;
  remainingTotal: number;
};

export function useTokenContract() {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [claimStatus, setClaimStatus] = useState<ClaimStatus | null>(null);
  const [contractBalance, setContractBalance] = useState<string>("0");
  const [userBalance, setUserBalance] = useState<string>("0");

  // 初始化以太坊提供者和合约
  useEffect(() => {
    if (window.ethereum) {
      const init = async () => {
        const provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(provider);
        
        const signer = await provider.getSigner();
        setSigner(signer);
        
        const contract = new ethers.Contract(
          contractAddress,
          VSampleToken.abi,
          signer
        );
        setContract(contract);
        
        // 获取账户
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
        
        // 检查是否是owner
        const owner = await contract.owner();
        setIsOwner(accounts[0].toLowerCase() === owner.toLowerCase());
        
        // 初始化数据
        updateBalances(contract, accounts[0]);
        updateClaimStatus(contract, accounts[0]);
      };
      
      init();
      
      // 监听账户变化
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        setAccount(accounts[0]);
        if (contract && accounts[0]) {
          updateBalances(contract, accounts[0]);
          updateClaimStatus(contract, accounts[0]);
          contract.owner().then((owner: string) => {
            setIsOwner(accounts[0].toLowerCase() === owner.toLowerCase());
          });
        }
      });
    }
  }, []);

  const updateBalances = async (contract: ethers.Contract, account: string) => {
    const contractBal = await contract.balanceOf(contractAddress);
    const userBal = await contract.balanceOf(account);
    setContractBalance(ethers.formatEther(contractBal));
    setUserBalance(ethers.formatEther(userBal));
  };

  const updateClaimStatus = async (contract: ethers.Contract, account: string) => {
    const status = await contract.getClaimStatus(account);
    setClaimStatus({
      canClaim: status[0],
      availableToday: Number(status[1]),
      remainingTotal: Number(ethers.formatEther(status[2]))
    });
  };

  const claimTokens = async () => {
    if (!contract) return;
    try {
      const tx = await contract.claim();
      await tx.wait();
      if (account) {
        updateBalances(contract, account);
        updateClaimStatus(contract, account);
      }
      return true;
    } catch (error) {
      console.error("Claim error:", error);
      return false;
    }
  };

  const withdrawTokens = async (amount: string, to: string) => {
    if (!contract || !isOwner) return false;
    try {
      const tx = await contract.withdrawRemaining(
        to,
        ethers.parseEther(amount)
      );
      await tx.wait();
      if (account) {
        updateBalances(contract, account);
      }
      return true;
    } catch (error) {
      console.error("Withdraw error:", error);
      return false;
    }
  };
  // 用户点击连接时调用
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("请安装MetaMask!");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, VSampleToken.abi, signer);

      setProvider(provider);
      setSigner(signer);
      setContract(contract);
      setAccount(accounts[0]);

      // 初始化数据
      updateBalances(contract, accounts[0]);
      updateClaimStatus(contract, accounts[0]);
    } catch (error) {
      console.error("连接失败:", error);
    }
  };
  return {
    provider,
    signer,
    contract,
    account,
    isOwner,
    claimStatus,
    contractBalance,
    userBalance,
    claimTokens,
    withdrawTokens,
    updateClaimStatus: () => account && contract && updateClaimStatus(contract, account),
    updateBalances: () => account && contract && updateBalances(contract, account),
    connectWallet
  };
}