const { ethers, getNamedAccounts, deployments } = require("hardhat");

async function main() {
  // 获取部署者账户
  const { deployer } = await getNamedAccounts();

  const fundMeDeployment = await deployments.get("FundMe"); 
  const deployerSigner = await ethers.getSigner(deployer);
  console.log(`FundMe contract deployed at ${fundMeDeployment.address}`);

  // 创建实际合约 
  // 下面这种是原生的方式，需要指定合约名称和地址，还有Signer
  const fundMe = await ethers.getContractAt(
    "FundMe",
    fundMeDeployment.address,
    deployerSigner
  );
  // 使用hardhat封装的方法
  // const fundMe = await ethers.getContract("FundMe", deployerSigner);


  console.log("Funding contract....");

  // 获取已部署的FundMe合约实例
  console.log(`Got contract FundMe at ${fundMe.address}`);

  // 调用fund函数，充值0.1ETH （要求>=5 USD 对应的ETH）
  const transactionResponse = await fundMe.fund({
    value: ethers.utils.parseEther("0.02"),
  });
  // 等待交易确认
  await transactionResponse.wait(1);
  console.log("Funded!!! successfully");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.log(error.message);
    process.exit(1);
  });
