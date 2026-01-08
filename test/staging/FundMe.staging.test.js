const { assert } = require("chai");
const { deployments, ethers, getNamedAccounts } = require("hardhat");
const { developmentChains } = require("../../helper-hardhat-config");

// 仅在测试网执行staging测试
!developmentChains.includes(network.name)
  ? describe.skip
  : describe("FundMe Staging Tests", function () {
      let fundMe;
      let deployer;
      const sendValue = ethers.utils.parseEther("0.1");

      beforeEach(async function () {
        deployer = await getNamedAccounts().deployer;
        const fundMeDeployment=await deployments.get("FundMe");
        fundMe = await ethers.getContractAt("FundMe",fundMeDeployment.address,deployer);
        // fundMe = await ethers.getContractAt("FundMe", deployer);
      });

      it("allows people to fund and withdraw", async function () {
        // 充值ETH
        await fundMe.fund({ value: sendValue });
        // 提取ETH
        await fundMe.withdraw();
        // 验证合约余额为0
        const endingFundMeBalance = await ethers.provider.getBalance(
          fundMe.address
        );
        assert.equal(endingFundMeBalance.toString(), "0");
      });
    });
