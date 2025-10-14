"use client";

import type { NextPage } from "next";
import { useEffect, useState } from "react";
import { useAccount, useWalletClient } from "wagmi";
import { parseUnits } from "viem";
import { Logo } from "~~/components/Logo";
import { Address } from "~~/components/scaffold-eth";

import {
  createPublicClient,
  http,
  defineChain,
  type Address as AddressType,
} from "viem";

const liskSepolia = defineChain({
  id: 4202,
  network: "lisk-sepolia",
  name: "Lisk Sepolia Testnet",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: ["https://rpc.sepolia-api.lisk.com"],
    },
    public: {
      http: ["https://rpc.sepolia-api.lisk.com"],
    },
  },
  blockExplorers: {
    blockscout: {
      name: "Blockscout",
      url: "https://sepolia-blockscout.lisk.com",
    },
    default: {
      name: "Blockscout",
      url: "https://sepolia-blockscout.lisk.com",
    },
  },
  testnet: true,
});

const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }],
  },
  {
    type: "function",
    name: "symbol",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "string" }],
  },
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
] as const;

const client = createPublicClient({
  chain: liskSepolia,
  transport: http(),
});

const tokenAddress = "0xE6A609d4F3409B24daC9254Aa2bb35C28410DA68" as AddressType;

async function getTokenBalance(wallet: AddressType) {
  const [raw, decimals] = await Promise.all([
    client.readContract({
      address: tokenAddress,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [wallet],
    }) as Promise<bigint>,
    client.readContract({
      address: tokenAddress,
      abi: erc20Abi,
      functionName: "decimals",
    }) as Promise<number>,
  ]);

  return { raw, decimals };
}

function formatTokenTruncate(raw: bigint, decimals: number, fractionDigits: number, locale = "id-ID") {
  const base = 10n ** BigInt(decimals);
  const intPart = raw / base;
  const fracPart = raw % base;

  const shift = BigInt(decimals - fractionDigits);
  const fracTruncated =
    shift > 0n ? (fracPart / (10n ** shift)) : fracPart * (10n ** (-shift));

  const intStr = new Intl.NumberFormat(locale).format(Number(intPart));
  const fracStr = fracTruncated.toString().padStart(fractionDigits, "0");

  return `${intStr},${fracStr}`;
}

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const [balanceText, setBalanceText] = useState<string>("—");
  const [symbol, setSymbol] = useState<string>("EXT");

  const [recipient, setRecipient] = useState<string>("");
  const [amountStr, setAmountStr] = useState<string>("");
  const [tokenDecimals] = useState<number>(18);
  const { data: walletClient } = useWalletClient();


  useEffect(() => {
    (async () => {
      if (!connectedAddress) {
        setBalanceText("—");
        return;
      }
      try {
        const [{ raw, decimals }, sym] = await Promise.all([
          getTokenBalance(connectedAddress),
          client.readContract({
            address: tokenAddress,
            abi: erc20Abi,
            functionName: "symbol",
          }) as Promise<string>,
        ]);
        setSymbol(sym || "EXT");
        setBalanceText(formatTokenTruncate(raw, decimals, 4, "id-ID"));
      } catch (e) {
        console.error(e);
        setBalanceText("Error");
      }
    })();
  }, [connectedAddress]);

  return (
    <section className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 flex flex-col gap-2 items-center">
        <h1 className="text-center">
          <span className="block text-base mb-2">Welcome to</span>
          <span className="flex items-end gap-4 text-5xl font-bold">
            <Logo size={48} /> Scaffold-Lisk{" "}
          </span>
        </h1>
      </div>

      <div className="flex-grow bg-base-300 w-full px-8 py-8">
        <div className="flex justify-center items-center gap-12 flex-col sm:flex-row">
          
          <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-xs rounded-3xl">
            <h1 className="text-xl mb-6">
              Exluminated Token (EXT)
            </h1>
            <p>
              Your Balance
            </p>
            <p className="text-4xl mb-2 mt-2 break-all">{balanceText}</p>
            <p className="mb-2">{symbol}</p>
            <div className="mt-4 pt-4 self-end">
              <Address address={connectedAddress} />
            </div>
          </div>

        {/* Fungsi Transfer Token */}
          <div className="flex flex-col bg-base-100 px-8 py-4 text-left items-stretch w-[420px] rounded-3xl">
            <h1 className="text-xl mb-6">Transfer Tokens</h1>

            <label htmlFor="transferrecipient" className="mb-2 w-full text-sm opacity-80">
              Recipient Address
            </label>
            <input
              id="transferrecipient"
              name="transferrecipient"
              type="text"
              placeholder="0x.."
              className="input input-bordered w-full text-sm"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
            />

            <label htmlFor="transferamount" className="mt-2 mb-2 w-full text-sm opacity-80">
              Amount
            </label>
            <input
              id="transferamount"
              name="transferamount"
              type="text"
              placeholder="0.0"
              className="input input-bordered w-full text-sm"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={amountStr}
              onChange={e => setAmountStr(e.target.value)}
            />

            <div className="mt-auto pt-4 self-end">
              <button
                className="btn btn-success btn-sm items-center justify-center h-auto min-h-0 px-6 py-3"
                onClick={async () => {
                  try {
                    if (!connectedAddress) throw new Error("Wallet belum tersambung.");
                    if (!walletClient) throw new Error("Wallet client tidak tersedia.");
                    if (!recipient || !/^0x[0-9a-fA-F]{40}$/.test(recipient)) {
                      throw new Error("Alamat penerima tidak valid.");
                    }
                    if (!amountStr) throw new Error("Amount tidak boleh kosong.");

                    // parse amount sesuai decimals token
                    const amount = parseUnits(amountStr, tokenDecimals);

                    // Kirim tx: ERC20 transfer(to, amount)
                    const hash = await walletClient.writeContract({
                      address: tokenAddress,
                      abi: erc20Abi,
                      functionName: "transfer",
                      args: [recipient as AddressType, amount],
                      chain: liskSepolia,
                    });

                    console.log("Transfer tx hash:", hash);
                  } catch (err) {
                    console.error("Transfer failed:", err);
                    alert((err as Error).message ?? "Transfer failed");
                  }
                }}
              >
                Transfer
              </button>
            </div>
          </div>

          <div className="flex flex-col bg-base-100 px-10 py-4 text-center items-center max-w-s rounded-3xl">
            <h1 className="text-xl">
              Exluminated Builder Badge
            </h1>
            <div className="flex flex-row gap-4 mb-4 mt-2">

              <div className="flex flex-col">
                <label htmlFor="amount" className="w-full text-left text-sm opacity-80">
                  Total Minted
                </label>
                <p className="text-2xl">
                  3
                </p>
              </div>

              <div className="flex flex-col">
                <label htmlFor="amount" className="w-full text-left text-sm opacity-80">
                  You Own
                </label>
                <p className="text-2xl">
                  1
                </p>
              </div>

            </div>

            <label htmlFor="amount" className="w-full text-left text-sm opacity-80 mb-2">
              Mint to address (Leave empty for yourself)
            </label>

            <input
              id="nftaddress"
              name="nftaddress"
              type="text"
              placeholder="0x.. or leave empty"
              className="input input-bordered w-full text-sm"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
            />

            <div className="mt-auto pt-4 self-end">
              <button className="btn bg-black hover:bg-neutral-950 text-white border-none shadow-lg transition-colors 
                   inline-flex items-center justify-center h-auto min-h-0 px-6 py-3 rounded-full">
                Mint NFT
              </button>
            </div>

            <div className="mt-auto pt-2 self-start">
              <Address address={connectedAddress} />
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default Home;
