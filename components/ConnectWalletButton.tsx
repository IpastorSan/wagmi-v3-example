"use client";

import { useEffect, useState } from "react";
import { useConnect, useConnection, useConnectors, useDisconnect } from "wagmi";
import { Button } from "@/components/ui/button";

const formatAddress = (address?: string) => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export default function ConnectWalletButton() {
  const [mounted, setMounted] = useState(false);
  const connection = useConnection();
  const connect = useConnect();
  const connectors = useConnectors();
  const disconnect = useDisconnect();

  useEffect(() => {
    setMounted(true);
  }, []);

  const address = connection.address;
  const isConnected = connection.status === "connected";
  const isConnecting = connection.status === "connecting" || connect.isPending;

  const handleConnect = () => {
    const injectedConnector = connectors[0];
    if (!injectedConnector) return;
    connect.mutate({ connector: injectedConnector });
  };

  const handleDisconnect = () => {
    disconnect.mutate();
  };

  if (!mounted) {
    return (
      <Button disabled>
        Connect Wallet
      </Button>
    );
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-3">
        <div className="rounded-full border border-emerald-200/70 bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-700">
          {formatAddress(address)}
        </div>
        <Button variant="outline" size="sm" onClick={handleDisconnect}>
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={handleConnect} disabled={isConnecting}>
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </Button>
  );
}
