import { useCallback, useEffect, useMemo, useState } from 'react';
import { AptosClient } from 'aptos';
import { MODULE_FUNC, NETWORK } from '../utils';

// Lightweight wallet interface using window.aptos (Petra-compatible)
// Works without installing wallet adapter UI libs to keep minimal footprint.
export function useAptos() {
  const [account, setAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState('');
  const [stats, setStats] = useState({ garments: 0, discounts: 0, exists: false });

  const client = useMemo(() => new AptosClient(NETWORK.fullnode), []);

  const wallet = typeof window !== 'undefined' ? window.aptos : null;

  const connect = useCallback(async () => {
    try {
      if (!wallet) throw new Error('No Aptos wallet found. Install Petra Wallet.');
      const res = await wallet.connect();
      setAccount(res?.address);
      setIsConnected(true);
    } catch (e) {
      console.error(e);
      throw e;
    }
  }, [wallet]);

  const disconnect = useCallback(async () => {
    try {
      if (!wallet) return;
      await wallet.disconnect();
    } catch {}
    setAccount(null);
    setIsConnected(false);
  }, [wallet]);

  const ensureConnected = useCallback(async () => {
    if (!isConnected) await connect();
  }, [isConnected, connect]);

  const refreshStats = useCallback(async (addrOverride) => {
    try {
      const addr = addrOverride || account;
      if (!addr) return;
      const [exists] = await client.view({
        function: MODULE_FUNC.view_collection_exists,
        type_arguments: [],
        arguments: [addr],
      });
      const [garments, discounts] = await client.view({
        function: MODULE_FUNC.view_get_stats,
        type_arguments: [],
        arguments: [addr],
      });
      setStats({ garments: Number(garments), discounts: Number(discounts), exists: !!exists });
    } catch (e) {
      console.warn('Failed to refresh stats', e);
    }
  }, [client, account]);

  const submitPayload = useCallback(async (payload) => {
    if (!wallet) throw new Error('No wallet');
    setLoading(true);
    setTxStatus('Submitting transaction...');
    try {
      await ensureConnected();
      const pending = await wallet.signAndSubmitTransaction({
        type: 'entry_function_payload',
        ...payload,
      });
      setTxStatus('Pending: ' + pending.hash);
      // Wait for confirmation
      await client.waitForTransaction(pending.hash, { checkSuccess: true });
      setTxStatus('Success: ' + pending.hash);
      await refreshStats();
      return pending;
    } catch (e) {
      console.error(e);
      setTxStatus('Error: ' + (e?.message || 'Unknown error'));
      throw e;
    } finally {
      setLoading(false);
    }
  }, [wallet, client, ensureConnected, refreshStats]);

  const createCollection = useCallback(async () => {
    const payload = {
      function: MODULE_FUNC.create_collection,
      arguments: [],
      type_arguments: [],
    };
    return submitPayload(payload);
  }, [submitPayload]);

  const mintGarment = useCallback(async (garmentId) => {
    const payload = {
      function: MODULE_FUNC.mint_garment,
      arguments: [Number(garmentId)],
      type_arguments: [],
    };
    return submitPayload(payload);
  }, [submitPayload]);

  const mintDiscount = useCallback(async (percentage) => {
    const payload = {
      function: MODULE_FUNC.mint_discount,
      arguments: [Number(percentage)],
      type_arguments: [],
    };
    return submitPayload(payload);
  }, [submitPayload]);

  useEffect(() => {
    (async () => {
      try {
        if (wallet) {
          const connected = await wallet.isConnected?.();
          if (connected) {
            const acct = await wallet.account();
            setAccount(acct?.address);
            setIsConnected(true);
          }
        }
      } catch {}
    })();
  }, [wallet]);

  useEffect(() => {
    if (account) refreshStats(account);
  }, [account, refreshStats]);

  return {
    account,
    isConnected,
    connect,
    disconnect,
    loading,
    txStatus,
    stats,
    createCollection,
    mintGarment,
    mintDiscount,
    refreshStats,
  };
}

export default useAptos;
