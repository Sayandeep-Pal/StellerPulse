import {
    signTransaction,
    requestAccess,
    disconnect,
} from "@stellar/freighter-api";
import * as StellarSdk from "@stellar/stellar-sdk";


const HORIZON_URL = "https://horizon-testnet.stellar.org";
const NETWORK_PASSPHRASE = StellarSdk.Networks.TESTNET;
const server = new StellarSdk.Horizon.Server(HORIZON_URL);


export const connectWallet = async () => {
    const result = await requestAccess();
    // requestAccess returns an object with address property
    return typeof result === 'string' ? result : result.address;
};

export const disconnectWallet = async () => {
    await disconnect();
};

export const getXlmBalance = async (publicKey) => {
    try {
        const account = await server.loadAccount(publicKey);
        const xlm = account.balances.find(b => b.asset_type === "native");
        return xlm ? xlm.balance : "0";
    } catch {
        return "0";
    }
};

export const getTransactions = async (publicKey, limit = 10) => {
    try {
        const payments = await server
            .payments()
            .forAccount(publicKey)
            .order('desc')
            .limit(limit)
            .call();

        const formattedTransactions = payments.records
            .filter(payment => payment.type === 'payment' || payment.type === 'create_account')
            .map((payment) => ({
                id: payment.id,
                type: payment.type,
                from: payment.from || payment.funder,
                to: payment.to || payment.account,
                amount: payment.amount || payment.starting_balance,
                created_at: payment.created_at,
                transaction_hash: payment.transaction_hash
            }));

        return formattedTransactions;
    } catch (error) {
        console.error('Error loading transactions:', error);
        return [];
    }
};

export const sendPayment = async (fromPublicKey, toAddress, amount, memo = '') => {
    try {
        const account = await server.loadAccount(fromPublicKey);

        let transactionBuilder = new StellarSdk.TransactionBuilder(account, {
            fee: StellarSdk.BASE_FEE,
            networkPassphrase: NETWORK_PASSPHRASE,
        })
            .addOperation(
                StellarSdk.Operation.payment({
                    destination: toAddress,
                    asset: StellarSdk.Asset.native(),
                    amount: amount.toString(),
                })
            )
            .setTimeout(30);

        // Add memo if provided
        if (memo) {
            transactionBuilder = transactionBuilder.addMemo(StellarSdk.Memo.text(memo));
        }

        const transaction = transactionBuilder.build();

        // Sign with Freighter - returns object with signedTxXdr property
        const { signedTxXdr } = await signTransaction(transaction.toXDR(), {
            networkPassphrase: NETWORK_PASSPHRASE,
        });

        // Parse the signed transaction from XDR
        const signedTransaction = StellarSdk.TransactionBuilder.fromXDR(
            signedTxXdr,
            NETWORK_PASSPHRASE
        );

        // Submit transaction
        const result = await server.submitTransaction(signedTransaction);
        return { success: true, hash: result.hash };
    } catch (error) {
        console.error('Transaction error:', error);
        return { success: false, error: error.message };
    }
};

// Export server and constants for advanced usage
export { server, HORIZON_URL, NETWORK_PASSPHRASE };