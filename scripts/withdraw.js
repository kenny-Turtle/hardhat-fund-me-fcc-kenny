const { ethers, getNamedAccounts, deployments } = require("hardhat");


// 重试函数：网络不稳定时自动重试
async function retry(fn, retries = 3, delay = 5000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`❌ 操作失败，${delay/1000}秒后重试（剩余${retries - i - 1}次）：`, error.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

async function main() {
  // 获取部署账户
  const { deployer } = await getNamedAccounts();
  const fundMeDeployment = await deployments.get("FundMe");
  console.log(`FundMe contract deployed at ${fundMeDeployment.address}`);
  const deployerSigner = await ethers.getSigner(deployer);

  // 获取已部署的FundMe合约实例
  const fundMe = await ethers.getContractAt(
    "FundMe",
    fundMeDeployment.address,
    deployerSigner
  );
  console.log(`Got contract FundMe at ${fundMe.address}`);
  console.log("Withdrawing contract....");

  // 调用withdraw函数，提取合约中的资金（仅部署者可调用）
  // const transactionResponse = await fundMe.withdraw();
  const transactionResponse = await retry(() => fundMe.withdraw(), 3, 5000);
  transactionResponse.wait(1);
  console.log("Withdrawn!!! successfully");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.log(error.message);
    process.exit(1);
  });
