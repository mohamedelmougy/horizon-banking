import HeaderBox from "@/components/HeaderBox";
import RecentTransactions from "@/components/RecentTransactions";
import RightSidebar from "@/components/RightSidebar";
import TotalBalanceBox from "@/components/TotalBalanceBox";
import { getAccount, getAccounts } from "@/lib/actions/bank.actions";
import { getLoggedInUser } from "@/lib/actions/user.actions";

const Home = async ({ searchParams: { id, page } }: SearchParamProps) => {
  const currentPage = Number(page as string) || 1;
  const loggedIn = await getLoggedInUser();
  const userId = loggedIn["$id"];
  const accounts = await getAccounts({ userId });

  if (!accounts) return;

  const accountsData = accounts?.data;
  const appwriteItemId = (id as string) || accountsData[0]?.appwriteItemId;

  // Fetch full account details (including transactions) for every linked bank
  // so each tab in RecentTransactions can render its own transactions.
  const accountDetails = await Promise.all(
    (accountsData ?? []).map((account: Account) =>
      getAccount({ appwriteItemId: account.appwriteItemId })
    )
  );

  const transactionsByAccount = (accountsData ?? []).reduce(
    (acc: Record<string, Transaction[]>, account: Account, index: number) => {
      acc[account.appwriteItemId] =
        accountDetails[index]?.transactions ?? [];
      return acc;
    },
    {}
  );

  const selectedIndex = (accountsData ?? []).findIndex(
    (account: Account) => account.appwriteItemId === appwriteItemId
  );
  const selectedTransactions =
    (selectedIndex >= 0 ? accountDetails[selectedIndex]?.transactions : []) ?? [];

  return (
    <section className="home">
      <div className="home-content">
        <header className="home-header">
          <HeaderBox
            type="greeting"
            title="Welcome"
            user={loggedIn?.firstName || "Guest"}
            subtext="Access and manage your account and transactions efficiently."
          />
          <TotalBalanceBox
            accounts={accountsData}
            totalBanks={accounts?.totalBanks}
            totalCurrentBalance={accounts?.totalCurrentBalance}
          />
        </header>
        <RecentTransactions
          accounts={accountsData}
          transactionsByAccount={transactionsByAccount}
          appwriteItemId={appwriteItemId}
          page={currentPage}
        />
      </div>
      <RightSidebar
        user={loggedIn}
        transactions={selectedTransactions}
        banks={accountsData?.slice(0, 2)}
      />
    </section>
  );
};

export default Home;
