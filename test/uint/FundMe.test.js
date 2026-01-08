const { assert, expect } = require("chai");
const { deployments, ethers, getNamedAccounts } = require("hardhat");
const { developmentChains } = require("../../helper-hardhat-config");

// 仅在开发链上运行测试
!developmentChains.includes(network.name)
  ? describe.skip
  : describe("FundMe Uint Tests", function () {
      // 定义全局变量
      let fundMe;
      let mockV3Aggregator;
      let deployer;
      const sendValue = ethers.utils.parseEther("0.1"); // 0.1 ETH

      // 每个测试用例前执行
      beforeEach(async function () {
        // 获取部署账户的地址
        deployer = (await getNamedAccounts()).deployer;
        // 部署所有带all的合约
        await deployments.fixture(["all"]);
        // 获取Signer实例
        const deployerSigner = await ethers.getSigner(deployer);
        // 获取合约实例（连接到deployer）
        const fundMeDeployment = await deployments.get("FundMe");
        fundMe = await ethers.getContractAt(
          "FundMe",
          fundMeDeployment.address,
          deployerSigner
        );

        const mockV3Deployment = await deployments.get("MockV3Aggregator");
        mockV3Aggregator = await ethers.getContractAt(
          "MockV3Aggregator",
          mockV3Deployment.address,
          deployerSigner
        );

      });

      // 测试1:构造函数是否初始化正确
      describe("constructor", function () {
        it("sets the price feed address correctly", async function () {
          const response = await fundMe.getPriceFeed();
          assert.equal(response, mockV3Aggregator.address);
        });

        it("sets the owner correctly", async function () {
          const owner = await fundMe.getOwner();
          assert.equal(owner, deployer);
        });
      });

      // 测试2:fund函数功能
      describe("fund", async function () {
        it("Fails if you don't send enough ETH", async function () {
          // 预期：发送0 ETH会报错
          await expect(fundMe.fund()).to.be.revertedWith(
            "You need to spend more ETH!"
          );
        });

        it("Updates the amount funded data structure", async function () {
          await fundMe.fund({ value: sendValue });
          // 验证金额记录
          const response = await fundMe.getAddressToAmountFunded(deployer);
          assert.equal(response.toString(), sendValue.toString());
        });

        it("Adds funder to array of funders", async function () {
          await fundMe.fund({ value: sendValue });
          const funder = await fundMe.getFunder(0);
          assert.equal(funder, deployer);
        });
      });

      // 测试3:withdraw函数功能
      describe("withdraw", async function () {
        // 先充值ETH，再测试提取
        beforeEach(async function () {
          await fundMe.fund({ value: sendValue });
        });

        it("withdraw ETH from a single funder", async function () {
          // 获取初始余额
          const startingFundMeBalance = await ethers.provider.getBalance(
            fundMe.address
          );
          const startDeployerBalance = await ethers.provider.getBalance(
            deployer
          );

          // 提取资金
          const transactionResponse = await fundMe.withdraw();
          const transactionReceipt = await transactionResponse.wait(1);

          // 计算Gas消耗
          const { gasUsed, effectiveGasPrice } = transactionReceipt;
          const gasCost = gasUsed.mul(effectiveGasPrice);

          // 验证最终余额
          const endingFundMeBalance = await ethers.provider.getBalance(
            fundMe.address
          );
          const endingDeployerBalance = await ethers.provider.getBalance(
            deployer
          );

          // 验证最终余额
          assert.equal(endingFundMeBalance, 0);
          assert.equal(
            startingFundMeBalance.add(startDeployerBalance).toString(),
            endingDeployerBalance.add(gasCost).toString()
          );
        });
      });
    });
