const helpers = require("@nomicfoundation/hardhat-network-helpers");
import { ethers } from "hardhat";

const main = async () => {
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const DAIAddress = "0x6B175474E89094C44Da98b954EedeAC495271d0F";

  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";

  const USDCHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  const amounDaiInMax = ethers.parseUnits("1000", 6);
  const amountUSDCOut = ethers.parseUnits("950", 18);

  const path = [USDCAddress, DAIAddress];

  await helpers.impersonateAccount(USDCHolder);
  const impersonatedSigner = await ethers.getSigner(USDCHolder);

  const USDC = await ethers.getContractAt(
    "IERC20",
    USDCAddress,
    impersonatedSigner,
  );

  const DAI = await ethers.getContractAt(
    "IERC20",
    DAIAddress,
    impersonatedSigner,
  );

  const UniRouterContract = await ethers.getContractAt(
    "IUniswapV2Router",
    UNIRouter,
    impersonatedSigner,
  );

  const usdcBalanceBefore = await USDC.balanceOf(impersonatedSigner);

  const daiBalanceBefore = await DAI.balanceOf(impersonatedSigner);

  await USDC.approve(UNIRouter, amountUSDCOut);

  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;

  console.log(
    "=================Before========================================",
  );

  console.log("USDC BalanceOut before:", Number(usdcBalanceBefore));
  console.log("DAI BalanceIn before:", Number(daiBalanceBefore));

  const transaction = await UniRouterContract.swapTokensForExactTokens(
    amountUSDCOut,
    amounDaiInMax,
    path,
    impersonatedSigner,
    deadline,
  );

//   await transaction.wait();

  await transaction.wait();

  console.log("=======After============");
  const usdcBalanceAfter = await USDC.balanceOf(impersonatedSigner);
  const daiBalanceAfter = await DAI.balanceOf(impersonatedSigner);
  console.log("dai balanceIn after", Number(daiBalanceAfter));
  console.log("usdc balanceOut after", Number(usdcBalanceAfter));

  console.log("=========Difference==========");
  const newUsdcValue = Number(usdcBalanceBefore - usdcBalanceAfter);
  const newdaaoValue = daiBalanceAfter - daiBalanceAfter;
  console.log("NEW USDC BALANCE: ", ethers.formatUnits(newUsdcValue, 6));
  console.log("NEW dai BALANCE: ", ethers.formatEther(newdaaoValue));
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
