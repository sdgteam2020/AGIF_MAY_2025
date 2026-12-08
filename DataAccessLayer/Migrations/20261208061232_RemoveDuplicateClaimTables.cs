using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataAccessLayer.Migrations
{
    /// <inheritdoc />
    public partial class RemoveDuplicateClaimTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "trnClaimAccountDetails");

            migrationBuilder.DropTable(
                name: "trnClaimAddressDetails");

            migrationBuilder.DropTable(
                name: "trnClaimDigitalSignRecords");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "trnClaimAccountDetails",
                columns: table => new
                {
                    AccountId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ApplicationId = table.Column<int>(type: "int", nullable: false),
                    BankId = table.Column<int>(type: "int", nullable: false),
                    IfsCode = table.Column<string>(type: "nvarchar(11)", maxLength: 11, nullable: false),
                    NameOfBankBranch = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SalaryAcctNo = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    UpdatedOn = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trnClaimAccountDetails", x => x.AccountId);
                    table.ForeignKey(
                        name: "FK_trnClaimAccountDetails_MBank_BankId",
                        column: x => x.BankId,
                        principalTable: "MBank",
                        principalColumn: "BankId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_trnClaimAccountDetails_trnClaim_ApplicationId",
                        column: x => x.ApplicationId,
                        principalTable: "trnClaim",
                        principalColumn: "ApplicationId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "trnClaimAddressDetails",
                columns: table => new
                {
                    AddressId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ApplicationId = table.Column<int>(type: "int", nullable: false),
                    Distt = table.Column<int>(type: "int", nullable: false),
                    State = table.Column<int>(type: "int", nullable: false),
                    Code = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    PostOffice = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    UpdatedOn = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Vill_Town = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trnClaimAddressDetails", x => x.AddressId);
                    table.ForeignKey(
                        name: "FK_trnClaimAddressDetails_MDist_Distt",
                        column: x => x.Distt,
                        principalTable: "MDist",
                        principalColumn: "DistrictId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_trnClaimAddressDetails_MState_State",
                        column: x => x.State,
                        principalTable: "MState",
                        principalColumn: "StateId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_trnClaimAddressDetails_trnClaim_ApplicationId",
                        column: x => x.ApplicationId,
                        principalTable: "trnClaim",
                        principalColumn: "ApplicationId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "trnClaimDigitalSignRecords",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IpAddressId = table.Column<int>(type: "int", nullable: false),
                    ProfileId = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    ApplId = table.Column<int>(type: "int", nullable: false),
                    IsRejectced = table.Column<bool>(type: "bit", nullable: false),
                    IsSign = table.Column<bool>(type: "bit", nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SignOn = table.Column<DateTime>(type: "datetime2", nullable: true),
                    XMLSignResponse = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trnClaimDigitalSignRecords", x => x.Id);
                    table.ForeignKey(
                        name: "FK_trnClaimDigitalSignRecords_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_trnClaimDigitalSignRecords_MIpAddresses_IpAddressId",
                        column: x => x.IpAddressId,
                        principalTable: "MIpAddresses",
                        principalColumn: "IpAddressId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_trnClaimDigitalSignRecords_UserProfiles_ProfileId",
                        column: x => x.ProfileId,
                        principalTable: "UserProfiles",
                        principalColumn: "ProfileId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimAccountDetails_ApplicationId",
                table: "trnClaimAccountDetails",
                column: "ApplicationId");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimAccountDetails_BankId",
                table: "trnClaimAccountDetails",
                column: "BankId");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimAddressDetails_ApplicationId",
                table: "trnClaimAddressDetails",
                column: "ApplicationId");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimAddressDetails_Distt",
                table: "trnClaimAddressDetails",
                column: "Distt");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimAddressDetails_State",
                table: "trnClaimAddressDetails",
                column: "State");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimDigitalSignRecords_IpAddressId",
                table: "trnClaimDigitalSignRecords",
                column: "IpAddressId");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimDigitalSignRecords_ProfileId",
                table: "trnClaimDigitalSignRecords",
                column: "ProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_trnClaimDigitalSignRecords_UserId",
                table: "trnClaimDigitalSignRecords",
                column: "UserId");
        }
    }
}
