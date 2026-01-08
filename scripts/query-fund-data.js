const { ethers, getNamedAccounts, deployments } = require("hardhat");

/**
 * 脚本功能：命令行传参调用 FundMe 合约的 getAddressToAmountFunded 和 getFunder 方法
 * 使用方式：
 * 1. 查询指定地址的捐赠金额：yarn hardhat run scripts/query-fund-data.js --network ganache address 0x你的地址
 * 2. 查询指定索引的捐赠者：yarn hardhat run scripts/query-fund-data.js --network ganache index 0
 */
async function main() {
  const args = process.argv.slice(2);

  if (args.length !== 2) {
    console.error("❌ 参数错误！正确用法：");
    console.error(
      "  查询捐赠金额：yarn hardhat run scripts/query-fund-data.js --network ganache address <钱包地址>"
    );
    console.error(
      "  查询捐赠者：yarn hardhat run scripts/query-fund-data.js --network ganache index <数字索引>"
    );
    process.exit(1);
  }

  const [operationType, paramValue]=args;

  const{deployer}=await getNamedAccounts();
  const deployerSigner=await ethers.getSigner(deployer);
  
  const fundMeDeployment=await deployments.get("FundMe");
  const fundMe=await ethers.getContractAt("FundMe",fundMeDeployment.address,deployerSigner);

  try{
    if(operationType==="address"){
        if(!ethers.utils.isAddress(paramValue)){
            console.error("❌ 无效的钱包地址！");
            process.exit(1);
        }
        const amount = await fundMe.getAddressToAmountFunded(paramValue);
        console.log(`地址 ${paramValue} 捐赠了 ${ethers.utils.formatEther(amount)} ETH`);
    }else if(operationType==="index"){
        const index=parseInt(paramValue);
        if(isNaN(index) || index<0){
            console.error("❌ 无效的索引值！");
            process.exit(1);
        }
        const funderAddress=await fundMe.getFunder(index);
        console.log(`索引 ${index} 对应的捐赠者地址是 ${funderAddress}`);
    }else {
        console.error("❌ 无效的操作类型！请使用 'address' 或 'index'。");
        process.exit(1);
    }
  }catch(error){
    console.error("❌ 查询失败，错误信息：",error);
    process.exit(1);
  }


}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.log(error.message);
    process.exit(1);
  });
