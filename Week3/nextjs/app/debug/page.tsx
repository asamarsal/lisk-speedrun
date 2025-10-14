import { DebugContracts } from "./_components/DebugContracts";
import type { NextPage } from "next";
import { getMetadata } from "~~/utils/scaffold-eth/getMetadata";

export const metadata = getMetadata({
  title: "Debug Contracts",
  description: "Debug your deployed 🏗 Scaffold-Lisk contracts in an easy way",
});

const Debug: NextPage = () => {
  return (
    <section className="flex flex-col items-center gap-4 w-full">
      <DebugContracts />
    </section>
  );
};

export default Debug;
