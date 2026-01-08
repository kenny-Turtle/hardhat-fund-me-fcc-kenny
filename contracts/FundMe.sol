// SPDX-License-Identifier: MIT

pragma solidity ^0.8.17;

// 导入价格转换库
import "./PriceConverter.sol";

// 自定义错误（Gas优化： 比require字符串更加省Gas）
error FundMe__NotOwner();

// NatSpec注释（规范文档）
/**
 * @title FundMe
 * @author Kenny
 * @notice 这是一个简单的合约，用于接收ETH并记录捐赠者
 * @dev 本合约基于Chainlink价格喂价合约，用于将ETH转换为USD金额
 */
contract FundMe {
    // 状态变量（前缀规范： s_表示存储变量，节省Gas）
    using PriceConverter for uint256; // 绑定库函数到uint256类型

    uint256 public constant MINIMUM_USD = 50 * 1e18; // 最小捐赠金额，单位：USD，18位小数
    address[] private s_funders; // 捐赠者地址数组
    mapping(address => uint256) private s_addressToAmountFunded; // 地址-捐赠金额映射
    address private immutable i_owner; // 合约拥有者（immutable 部署后不可变，节省Gas）
    AggregatorV3Interface private s_priceFeed; // Chainlink价格喂价合约接口

    // 修饰器
    modifier onlyOwner() {
        require(msg.sender == i_owner, "Not owner!");
        _; // 执行函数体
    }

    // 构造函数： 初始化合约拥有者为部署者
    constructor(address priceFeedAddress) {
        i_owner = msg.sender; // 部署者成为合约拥有者
        s_priceFeed = AggregatorV3Interface(priceFeedAddress); // 初始化价格喂价合约地址
    }

    /**
     * @notice 接收捐赠ETH
     * @dev 验证捐赠金额是否达到最低要求，记录捐赠者地址和金额
     */
    function fund() public payable {
        // 验证捐赠金额是否达到最低要求
        require(
            msg.value.getConversionRate(s_priceFeed) >= MINIMUM_USD,
            "You need to spend more ETH!"
        );
        s_funders.push(msg.sender); // 记录捐赠者地址
        s_addressToAmountFunded[msg.sender] += msg.value; // 记录捐赠金额
    }

    /**
     * @notice 提取合约中的所有ETH（仅限拥有者）
     * @dev 重置捐赠者记录，转移合约余额到拥有者地址
     */
    function withdraw() public onlyOwner {
        // 重置众筹者记录
        for (
            uint256 funderIndex = 0;
            funderIndex < s_funders.length;
            funderIndex++
        ) {
            address funder = s_funders[funderIndex];
            s_addressToAmountFunded[funder] = 0;
        }
        s_funders = new address[](0); // 重置捐赠者数组
        // 提取合约余额到拥有者地址
        (bool success, ) = i_owner.call{value: address(this).balance}("");
        require(success, "Transfer failed");
    }

    function cheaperWithdraw() public onlyOwner{
        address[] memory funders = s_funders; // 将存储变量复制到内存，节省Gas
        // 重置众筹者记录
        for (
            uint256 funderIndex = 0;
            funderIndex < funders.length;
            funderIndex++
        ) {
            address funder = funders[funderIndex];
            s_addressToAmountFunded[funder] = 0;
        }
        s_funders = new address[](0); // 重置捐赠者数组
        // 提取合约余额到拥有者地址
        (bool success, ) = i_owner.call{value: address(this).balance}("");
        require(success, "Transfer failed");
    }

    // 视图函数（只读，不消耗Gas）
    function getOwner() public view returns (address) {
        return i_owner;
    }

    function getFunder(uint256 index) public view returns (address) {
        return s_funders[index];
    }

    function getAddressToAmountFunded(
        address funder
    ) public view returns (uint256) {
        return s_addressToAmountFunded[funder];
    }

    function getPriceFeed() public view returns (AggregatorV3Interface) {
        return s_priceFeed;
    }
}
