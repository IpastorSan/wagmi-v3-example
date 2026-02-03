"use client";

import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract,
  useReadContracts,
  useChainId,
  useSwitchChain,
  useConnection,
  useWatchContractEvent,
} from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { Address, decodeEventLog } from "viem";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NFT_CONTRACT_ADDRESS, NFT_CONTRACT_ABI } from "@/lib/nft-contract";
import { useEffect, useState } from "react";

export default function ContractDemo() {
  const [recipientAddress, setRecipientAddress] = useState<string>("");
  const [nftView, setNftView] = useState<"latest" | "all">("latest");
  const [latestTransfer, setLatestTransfer] = useState<{
    tokenId: bigint;
    from: Address;
    to: Address;
  } | null>(null);
  const chainId = useChainId();
  const switchChain = useSwitchChain();
  const isBaseSepolia = chainId === baseSepolia.id;
  const connection = useConnection();
  const address = connection.address;
  const isConnected = connection.status === "connected";

  // v3 pattern: get the mutation object
  const writeContract = useWriteContract();

  // Wait for transaction receipt using the hash from writeContract.data
  const { data: receipt, isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: writeContract.data as `0x${string}`
    });

  // Read total minted NFTs
  const { data: totalMinted, refetch: refetchTotalMinted } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: "totalMinted",
    chainId: baseSepolia.id,
  });

  const { data: balanceOf, refetch: refetchBalanceOf } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: baseSepolia.id,
    query: {
      enabled: isConnected && !!address,
    },
  });

  const ownedCount = balanceOf ? Number(balanceOf) : 0;
  const tokenIdContracts = isConnected && ownedCount > 0
    ? Array.from({ length: ownedCount }, (_, index) => ({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "tokenOfOwnerByIndex",
      args: [address, BigInt(index)],
      chainId: baseSepolia.id,
    }))
    : [];

  const { data: ownedTokenIds, refetch: refetchOwnedTokenIds } = useReadContracts({
    contracts: tokenIdContracts,
    query: {
      enabled: tokenIdContracts.length > 0,
    },
  });

  const tokenIds = ownedTokenIds
    ? ownedTokenIds
        .map((result) => result.result as bigint | undefined)
        .filter((value): value is bigint => typeof value === "bigint")
    : [];

  const tokenUriContracts = tokenIds.map((tokenId) => ({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: "tokenURI",
    args: [tokenId],
    chainId: baseSepolia.id,
  }));

  const { data: tokenUris, refetch: refetchTokenUris } = useReadContracts({
    contracts: tokenUriContracts,
    query: {
      enabled: tokenUriContracts.length > 0,
    },
  });

  const nftItems = tokenIds.map((tokenId, index) => {
    const uri = tokenUris?.[index]?.result as string | undefined;
    const metadata = parseTokenMetadata(uri);
    return {
      tokenId,
      name: metadata?.name ?? `Token #${tokenId.toString()}`,
      image: metadata?.image,
      description: metadata?.description,
    };
  });

  const latestNft = nftItems.length > 0 ? nftItems[nftItems.length - 1] : null;
  const latestTokenUri = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: "tokenURI",
    args: latestTransfer ? [latestTransfer.tokenId] : undefined,
    chainId: baseSepolia.id,
    query: {
      enabled: !!latestTransfer,
    },
  });
  const latestMetadata = parseTokenMetadata(latestTokenUri.data as string | undefined);
  const latestFromEvent = latestTransfer
    ? {
        tokenId: latestTransfer.tokenId,
        name: latestMetadata?.name ?? `Token #${latestTransfer.tokenId.toString()}`,
        image: latestMetadata?.image,
        description: latestMetadata?.description,
      }
    : null;

  useWatchContractEvent({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    eventName: "Transfer",
    args: isConnected && address ? { to: address } : undefined,
    chainId: baseSepolia.id,
    enabled: isConnected,
    onLogs: (logs) => {
      const log = logs?.[0];
      if (log?.data && log?.topics) {
        try {
          const decoded = decodeEventLog({
            abi: NFT_CONTRACT_ABI,
            data: log.data,
            topics: log.topics,
          });
          const args = decoded.args as { from?: Address; to?: Address; tokenId?: bigint };
          if (args?.tokenId && args?.from && args?.to) {
            setLatestTransfer({
              tokenId: args.tokenId,
              from: args.from,
              to: args.to,
            });
          }
        } catch {
          // ignore decode errors
        }
      }
      setNftView("latest");
      refetchTotalMinted();
      refetchBalanceOf();
      refetchOwnedTokenIds();
      refetchTokenUris();
    },
  });

  useEffect(() => {
    if (!isConfirmed || !receipt) return;
    setNftView("latest");
    refetchTotalMinted();
    refetchBalanceOf();
    refetchOwnedTokenIds();
    refetchTokenUris();
  }, [
    isConfirmed,
    receipt,
    refetchTotalMinted,
    refetchBalanceOf,
    refetchOwnedTokenIds,
    refetchTokenUris,
  ]);

  const handleMintToAddress = () => {
    if (!isBaseSepolia) {
      switchChain.mutate({ chainId: baseSepolia.id });
      return;
    }
    if (!recipientAddress) {
      alert("Please enter a recipient address");
      return;
    }

    console.log("Minting to address...");

    // v3 pattern: call .mutate() method
    writeContract.mutate({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "mint",
      args: [recipientAddress as Address],
      chainId: baseSepolia.id,
    }, {
      onSuccess: (hash) => {
        console.log("Transaction sent successfully:", hash);
      },
      onError: (error) => {
        console.error("Transaction failed:", error);
      },
    });
  };

  const handleMintToSelf = () => {
    if (!isBaseSepolia) {
      switchChain.mutate({ chainId: baseSepolia.id });
      return;
    }
    console.log("Minting to self...");

    writeContract.mutate({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "mintToSelf",
      chainId: baseSepolia.id,
    }, {
      onSuccess: (hash) => {
        console.log("Transaction sent successfully:", hash);
      },
      onError: (error) => {
        console.error("Transaction failed:", error);
      },
    });
  };

  return (
    <Card className="border border-white/60 bg-white/80 shadow-sm">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle className="text-xl">GaslessMintNFT</CardTitle>
            <CardDescription>
              Mint NFTs on Base Sepolia using the wagmi v3 mutation flow
            </CardDescription>
          </div>
          <div className="rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Base Sepolia
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
            Contract Address
          </p>
          <p className="mt-2 text-xs font-mono break-all text-slate-700">
            {NFT_CONTRACT_ADDRESS}
          </p>
          <div className="mt-3 flex items-center gap-3 text-sm">
            <span className="text-slate-500">Total Minted</span>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              {totalMinted?.toString() ?? "..."}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Mint to Address</h3>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Recipient Address
              </label>
              <Input
                type="text"
                placeholder="0x..."
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                className="font-mono"
              />
            </div>

            <Button
              onClick={handleMintToAddress}
              disabled={writeContract.isPending || isConfirming || switchChain.isPending}
              className="w-full"
            >
              {switchChain.isPending
                ? "Switching network..."
                : writeContract.isPending
                  ? "Sending..."
                  : isConfirming
                    ? "Confirming..."
                    : isBaseSepolia
                      ? "Mint to Address"
                      : "Switch to Base Sepolia"}
            </Button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex h-full flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Mint to Self</h3>
              <p className="text-sm text-slate-500">
                Uses the connected wallet address. Ideal for quick testing once the wallet button is wired in.
              </p>
            </div>
            <Button
              onClick={handleMintToSelf}
              disabled={writeContract.isPending || isConfirming || switchChain.isPending}
              variant="secondary"
              className="w-full"
            >
              {switchChain.isPending
                ? "Switching network..."
                : writeContract.isPending
                  ? "Sending..."
                  : isConfirming
                    ? "Confirming..."
                    : isBaseSepolia
                      ? "Mint to Connected Wallet"
                      : "Switch to Base Sepolia"}
            </Button>
          </div>
        </div>

        <div className="border-t border-slate-200/70 pt-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Status Information</h3>

          <div className="grid gap-2 md:grid-cols-2">
            <StatusRow
              label="isPending"
              value={writeContract.isPending}
              description="Transaction is being sent"
            />
            <StatusRow
              label="isSuccess"
              value={writeContract.isSuccess}
              description="Transaction was sent successfully"
            />
            <StatusRow
              label="isError"
              value={writeContract.isError}
              description="Transaction failed"
            />
            <StatusRow
              label="isConfirming"
              value={isConfirming}
              description="Waiting for confirmation"
            />
            <StatusRow
              label="isConfirmed"
              value={isConfirmed}
              description="Transaction confirmed on chain"
            />
          </div>

          {writeContract.data && (
            <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white/80 p-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500 mb-1">Transaction Hash</p>
              <a
                href={`https://sepolia.basescan.org/tx/${writeContract.data}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono break-all text-emerald-700 hover:underline"
              >
                {writeContract.data}
              </a>
            </div>
          )}

          {writeContract.error && (
            <div className="mt-4 rounded-2xl border border-red-200/80 bg-red-50/80 p-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-red-600 mb-1">Error</p>
              <p className="text-xs text-red-600">
                {writeContract.error.message}
              </p>
            </div>
          )}

          {receipt && (
            <div className="mt-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-700 mb-1">Receipt</p>
              <p className="text-xs text-emerald-700">
                Block: {receipt.blockNumber.toString()}
              </p>
              <p className="text-xs text-emerald-700">
                Status: {receipt.status}
              </p>
            </div>
          )}

          {latestTransfer && (
            <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-600 mb-1">Decoded Transfer</p>
              <p className="text-xs text-slate-600">
                Token ID: {latestTransfer.tokenId.toString()}
              </p>
              <p className="text-xs text-slate-600">
                From: {latestTransfer.from}
              </p>
              <p className="text-xs text-slate-600">
                To: {latestTransfer.to}
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200/70 pt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900">Your NFTs</h3>
            <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => setNftView("latest")}
                className={`rounded-full px-3 py-1 ${nftView === "latest" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
              >
                Latest Mint
              </button>
              <button
                type="button"
                onClick={() => setNftView("all")}
                className={`rounded-full px-3 py-1 ${nftView === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
              >
                Collection
              </button>
            </div>
          </div>

          {!isConnected && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm text-slate-500">
              Connect your wallet to load your NFTs.
            </div>
          )}

          {isConnected && nftView === "latest" && (
            (latestFromEvent || latestNft) ? (
              <div className="grid gap-4 md:grid-cols-[160px_1fr]">
                <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-3">
                  {(latestFromEvent?.image ?? latestNft?.image) ? (
                    <img
                      src={latestFromEvent?.image ?? latestNft?.image}
                      alt={latestFromEvent?.name ?? latestNft?.name ?? "Latest NFT"}
                      className="h-36 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-36 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-500">
                      Image not available
                    </div>
                  )}
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Latest Mint</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{latestFromEvent?.name ?? latestNft?.name}</p>
                  <p className="mt-1 text-sm text-slate-500">Token ID: {(latestFromEvent?.tokenId ?? latestNft?.tokenId)?.toString()}</p>
                  {(latestFromEvent?.description ?? latestNft?.description) && (
                    <p className="mt-3 text-sm text-slate-600">{latestFromEvent?.description ?? latestNft?.description}</p>
                  )}
                  {latestTransfer && (
                    <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                      Transfer decoded: {latestTransfer.from.slice(0, 6)}...{latestTransfer.from.slice(-4)} → {latestTransfer.to.slice(0, 6)}...{latestTransfer.to.slice(-4)}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm text-slate-500">
                No NFTs found for this wallet yet.
              </div>
            )
          )}

          {isConnected && nftView === "all" && (
            nftItems.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {nftItems.map((nft) => (
                  <div key={nft.tokenId.toString()} className="rounded-2xl border border-slate-200/80 bg-white/90 p-3">
                    <div className="rounded-xl bg-slate-100 p-2">
                      {nft.image ? (
                        <img
                          src={nft.image}
                          alt={nft.name}
                          className="h-40 w-full rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-40 items-center justify-center rounded-lg text-xs text-slate-500">
                          Image not available
                        </div>
                      )}
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-semibold text-slate-900">{nft.name}</p>
                      <p className="text-xs text-slate-500">Token ID: {nft.tokenId.toString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm text-slate-500">
                No NFTs found for this wallet yet.
              </div>
            )
          )}
        </div>

        <div className="border-t border-slate-200/70 pt-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">v3 Pattern Used</h3>
          <pre className="text-xs bg-slate-900 text-slate-50 p-3 rounded-2xl overflow-x-auto">
{`// v3: Get mutation object
const writeContract = useWriteContract();

// v3: Call .mutate() method
writeContract.mutate({
  address: NFT_CONTRACT_ADDRESS,
  abi: NFT_CONTRACT_ABI,
  functionName: "mint",
  args: [recipientAddress],
  chainId: baseSepolia.id,
});

// v3: Access data via writeContract.data
const { data: receipt } =
  useWaitForTransactionReceipt({
    hash: writeContract.data
  });`}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusRow({
  label,
  value,
  description
}: {
  label: string;
  value: boolean;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between py-1.5 px-3 rounded bg-slate-50">
      <div>
        <span className="font-mono text-xs text-slate-900">{label}</span>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <div className={`w-3 h-3 rounded-full ${value ? 'bg-green-500' : 'bg-slate-300'}`} />
    </div>
  );
}

function parseTokenMetadata(tokenUri?: string) {
  if (!tokenUri) return null;
  if (!tokenUri.startsWith("data:application/json;base64,")) return null;
  const base64 = tokenUri.split(",")[1];
  if (!base64) return null;
  try {
    const json = atob(base64);
    return JSON.parse(json) as {
      name?: string;
      description?: string;
      image?: string;
    };
  } catch {
    return null;
  }
}
