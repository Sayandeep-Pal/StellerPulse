import React, { useState, useEffect } from 'react';
import { 
  connectWallet as connectStellarWallet, 
  disconnectWallet as disconnectStellarWallet, 
  getXlmBalance,
  getTransactions as getStellarTransactions,
  sendPayment
} from './lib/steller';

function App() {
  const [publicKey, setPublicKey] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [balance, setBalance] = useState('0');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Connect to Freighter wallet
  const connectWallet = async () => {
    try {
      const address = await connectStellarWallet();
      
      setPublicKey(address);
      setIsConnected(true);
      setMessage({ text: 'Wallet connected successfully!', type: 'success' });
      
      // Load account details
      await loadAccountDetails(address);
    } catch (error) {
      setMessage({ text: `Failed to connect: ${error.message}`, type: 'error' });
      console.error('Connection error:', error);
    }
  };

  // Disconnect wallet
  const disconnectWallet = async () => {
    try {
      await disconnectStellarWallet();
      setPublicKey('');
      setIsConnected(false);
      setBalance('0');
      setTransactions([]);
      setMessage({ text: 'Wallet disconnected', type: 'info' });
    } catch (error) {
      console.error('Disconnect error:', error);
      // Still disconnect from UI even if there's an error
      setPublicKey('');
      setIsConnected(false);
      setBalance('0');
      setTransactions([]);
    }
  };

  // Load account balance and details
  const loadAccountDetails = async (pubKey) => {
    try {
      const xlmBalance = await getXlmBalance(pubKey);
      setBalance(xlmBalance);
      
      // Load recent transactions
      await loadTransactions(pubKey);
    } catch (error) {
      console.error('Error loading account:', error);
      setMessage({ text: 'Error loading account details', type: 'error' });
    }
  };

  // Load transaction history
  const loadTransactions = async (pubKey) => {
    try {
      const formattedTransactions = await getStellarTransactions(pubKey, 10);
      setTransactions(formattedTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  // Send XLM
  const sendXLM = async (e) => {
    e.preventDefault();
    
    if (!recipient || !amount) {
      setMessage({ text: 'Please fill in all required fields', type: 'error' });
      return;
    }

    if (parseFloat(amount) <= 0) {
      setMessage({ text: 'Amount must be greater than 0', type: 'error' });
      return;
    }

    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const result = await sendPayment(publicKey, recipient, amount, memo);
      
      if (result.success) {
        setMessage({ 
          text: `Transaction successful! Hash: ${result.hash.substring(0, 10)}...`, 
          type: 'success' 
        });
        
        // Reset form
        setRecipient('');
        setAmount('');
        setMemo('');
        
        // Reload account details
        await loadAccountDetails(publicKey);
      } else {
        setMessage({ 
          text: `Transaction failed: ${result.error}`, 
          type: 'error' 
        });
      }
    } catch (error) {
      console.error('Transaction error:', error);
      setMessage({ 
        text: `Transaction failed: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const refreshData = () => {
    if (publicKey) {
      loadAccountDetails(publicKey);
      setMessage({ text: 'Data refreshed', type: 'success' });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold mb-2 text-white">Stellar Wallet</h1>
          <p className="text-gray-400 text-sm">Send XLM and view transactions</p>
        </header>

        {/* Message Display */}
        {message.text && (
          <div
            className={`mb-6 p-3 rounded border text-xs ${
              message.type === 'success'
                ? 'border-gray-500 text-gray-200 bg-gray-900'
                : message.type === 'error'
                ? 'border-gray-700 text-gray-400 bg-gray-950'
                : 'border-gray-800 text-gray-300 bg-gray-900'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Wallet Connection */}
        {!isConnected ? (
          <div className="bg-gray-900 rounded p-6 border border-gray-800 text-center">
            <h2 className="text-lg font-semibold mb-2 text-white">Connect Wallet</h2>
            <p className="text-gray-500 mb-4 text-xs">Connect your Freighter wallet to get started</p>
            <button
              onClick={connectWallet}
              className="bg-white text-black font-semibold py-2 px-6 rounded hover:bg-gray-200 transition"
            >
              Connect Freighter
            </button>
          </div>
        ) : (
          <>
            {/* Account Info */}
            <div className="bg-gray-900 rounded p-5 border border-gray-800 mb-6">
              <div className="flex flex-col gap-2 mb-3">
                <span className="text-xs text-gray-400">Account</span>
                <span className="text-xs break-all text-gray-300">{publicKey}</span>
                <span className="text-2xl font-bold text-white">{parseFloat(balance).toFixed(2)} <span className="text-base font-normal text-gray-400">XLM</span></span>
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={refreshData}
                  className="bg-gray-800 text-gray-200 px-3 py-1 rounded text-xs hover:bg-gray-700"
                  title="Refresh"
                >Refresh</button>
                <button
                  onClick={disconnectWallet}
                  className="bg-gray-800 text-gray-400 px-3 py-1 rounded text-xs hover:bg-gray-700"
                >Disconnect</button>
              </div>
            </div>

            {/* Send XLM Form */}
            <div className="bg-gray-900 rounded p-5 border border-gray-800 mb-6">
              <h2 className="text-base font-semibold mb-3 text-white">Send XLM</h2>
              <form onSubmit={sendXLM} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Recipient Address
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="G..."
                    className="w-full bg-black border border-gray-800 rounded px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Amount (XLM)
                  </label>
                  <input
                    type="number"
                    step="0.0000001"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-black border border-gray-800 rounded px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Memo (Optional)
                  </label>
                  <input
                    type="text"
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    placeholder="Add a note..."
                    maxLength={28}
                    className="w-full bg-black border border-gray-800 rounded px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-black font-semibold py-2 rounded hover:bg-gray-200 disabled:bg-gray-800 disabled:text-gray-500 text-xs transition"
                >
                  {loading ? 'Sending...' : 'Send XLM'}
                </button>
              </form>
            </div>

            {/* Transaction History */}
            <div className="bg-gray-900 rounded p-5 border border-gray-800">
              <h2 className="text-base font-semibold mb-3 text-white">Recent Transactions</h2>
              {transactions.length === 0 ? (
                <p className="text-gray-500 text-center py-6 text-xs">No transactions found</p>
              ) : (
                <div className="space-y-2">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="bg-black rounded p-3 border border-gray-800 text-xs flex flex-col gap-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-200">{tx.to === publicKey ? 'Received' : 'Sent'}</span>
                        <span className="text-gray-400">{parseFloat(tx.amount).toFixed(2)} XLM</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{tx.type === 'create_account' ? 'Account Created' : 'Payment'}</span>
                        <span className="text-gray-600">{new Date(tx.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-gray-600">From: {tx.from.substring(0, 6)}...{tx.from.substring(tx.from.length - 4)}</span>
                        <span className="text-gray-600">To: {tx.to.substring(0, 6)}...{tx.to.substring(tx.to.length - 4)}</span>
                      </div>
                      <a
                        href={`https://stellar.expert/explorer/testnet/tx/${tx.transaction_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-500 underline mt-1 hover:text-white"
                      >
                        View on Explorer
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="mt-8 text-center text-gray-700 text-xs">
          <p>Stellar Testnet • Freighter Wallet</p>
        </footer>
      </div>
    </div>
  );
}

export default App;