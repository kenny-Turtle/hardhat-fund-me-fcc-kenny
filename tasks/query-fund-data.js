const { task } = require("hardhat/config");

task("query-fund-data", "Queries fund data from FundMe contract")
  .addParam("type", "操作类型：address（查金额） / index（查捐赠者）")
  .addParam("value", "参数值： 钱包地址  或  数字索引")
  .setAction(async (taskArgs, hre) => {
    const { type: operationType, value: paramValue } = taskArgs;
    const { ethers, getNamedAccounts, deployments } = hre;

    const { deployer } = await getNamedAccounts();
    const deployerSigner = await ethers.getSigner(deployer);
    const fundMeDeployment = await deployments.get("FundMe");
    const fundMe = await ethers.getContractAt(
      "FundMe",
      fundMeDeployment.address,
      deployerSigner
    );
    try {
      if (operationType === "address") {
        if (!ethers.utils.isAddress(paramValue)) {
          console.error("❌ 无效的钱包地址！");
          process.exit(1);
        }
        const amount = await fundMe.getAddressToAmountFunded(paramValue);
        console.log(
          `地址 ${paramValue} 捐赠了 ${ethers.utils.formatEther(amount)} ETH`
        );
      } else if (operationType === "index") {
        const index = parseInt(paramValue);
        if (isNaN(index) || index < 0) {
          console.error("❌ 无效的索引值！");
          process.exit(1);
        }
        const funderAddress = await fundMe.getFunder(index);
        console.log(`索引 ${index} 对应的捐赠者地址是 ${funderAddress}`);
      }
    } catch (error) {
      console.error("❌ 查询失败，错误信息：", error);
      process.exit(1);
    }
  });

module.exports = {};
