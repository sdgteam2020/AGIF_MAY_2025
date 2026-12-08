using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataAccessLayer.Migrations
{
    /// <inheritdoc />
    public partial class AddClaimAccountForeignKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_trnAccountDetails_trnApplications_ApplicationId",
                table: "trnAccountDetails");

            migrationBuilder.AddColumn<int>(
                name: "ClaimApplicationId",
                table: "trnAccountDetails",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_trnAccountDetails_ClaimApplicationId",
                table: "trnAccountDetails",
                column: "ClaimApplicationId");

            migrationBuilder.AddCheckConstraint(
                name: "CK_trnAccountDetails_Application",
                table: "trnAccountDetails",
                sql: "([ApplicationId] IS NOT NULL AND [ClaimApplicationId] IS NULL)\r\n        OR\r\n        ([ApplicationId] IS NULL AND [ClaimApplicationId] IS NOT NULL)");

            migrationBuilder.AddForeignKey(
                name: "FK_trnAccountDetails_trnApplications_ApplicationId",
                table: "trnAccountDetails",
                column: "ApplicationId",
                principalTable: "trnApplications",
                principalColumn: "ApplicationId");

            migrationBuilder.AddForeignKey(
                name: "FK_trnAccountDetails_trnClaim_ClaimApplicationId",
                table: "trnAccountDetails",
                column: "ClaimApplicationId",
                principalTable: "trnClaim",
                principalColumn: "ApplicationId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_trnAccountDetails_trnApplications_ApplicationId",
                table: "trnAccountDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_trnAccountDetails_trnClaim_ClaimApplicationId",
                table: "trnAccountDetails");

            migrationBuilder.DropIndex(
                name: "IX_trnAccountDetails_ClaimApplicationId",
                table: "trnAccountDetails");

            migrationBuilder.DropCheckConstraint(
                name: "CK_trnAccountDetails_Application",
                table: "trnAccountDetails");

            migrationBuilder.DropColumn(
                name: "ClaimApplicationId",
                table: "trnAccountDetails");

            migrationBuilder.AddForeignKey(
                name: "FK_trnAccountDetails_trnApplications_ApplicationId",
                table: "trnAccountDetails",
                column: "ApplicationId",
                principalTable: "trnApplications",
                principalColumn: "ApplicationId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
