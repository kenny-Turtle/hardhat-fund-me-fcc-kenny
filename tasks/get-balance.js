const { task } = require("hardhat/config");

task("get-balance", "获取指定地址的ETH余额")
  .addParam("address", "要查询的以太坊地址")
  .setAction(async (taskArgs, hre) => {
    const { address } = taskArgs;
    const balanceWei = await hre.ethers.provider.getBalance(address);
    console.log(
      `地址 ${address} 的ETH余额为：${hre.ethers.utils.formatEther(
        balanceWei
      )} ETH`
    );
  });

  module.exports = {};