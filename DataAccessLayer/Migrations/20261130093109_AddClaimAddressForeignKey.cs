using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataAccessLayer.Migrations
{
    /// <inheritdoc />
    public partial class AddClaimAddressForeignKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_trnAddressDetails_trnApplications_ApplicationId",
                table: "trnAddressDetails");


            migrationBuilder.AlterColumn<string>(
                name: "PropertyHolderName",
                table: "trnPropertyRenovation",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "AddressOfProperty",
                table: "trnPropertyRenovation",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "PCA_modelName",
                table: "trnPCA",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "PCA_companyName",
                table: "trnPCA",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "NameOfChild",
                table: "trnMarriageward",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "PropertySeller",
                table: "trnHBA",
                type: "nvarchar(250)",
                maxLength: 250,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "PropertyAddress",
                table: "trnHBA",
                type: "nvarchar(250)",
                maxLength: 250,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(300)",
                oldMaxLength: 300);

            migrationBuilder.AlterColumn<string>(
                name: "CollegeInstitution",
                table: "trnEducationDetails",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "ChildName",
                table: "trnEducationDetails",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "ModelName",
                table: "trnCar",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "DrivingLicenseNo",
                table: "trnCar",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "CompanyName",
                table: "trnCar",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);
            
            migrationBuilder.Sql(@"
    IF COL_LENGTH('dbo.TrnApprovedLogs', 'IpAddressId') IS NULL
    BEGIN
        ALTER TABLE dbo.TrnApprovedLogs
        ADD IpAddressId INT NOT NULL DEFAULT (0);
    END
");

            migrationBuilder.AlterColumn<int>(
                name: "ApplicationId",
                table: "trnAddressDetails",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<int>(
                name: "ClaimApplicationId",
                table: "trnAddressDetails",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_trnAddressDetails_ClaimApplicationId",
                table: "trnAddressDetails",
                column: "ClaimApplicationId");

            migrationBuilder.AddCheckConstraint(
                name: "CK_trnAddressDetails_Application",
                table: "trnAddressDetails",
                sql: "([ApplicationId] IS NOT NULL AND [ClaimApplicationId] IS NULL)\r\n            OR\r\n            ([ApplicationId] IS NULL AND [ClaimApplicationId] IS NOT NULL)");

            migrationBuilder.AddForeignKey(
                name: "FK_trnAddressDetails_trnApplications_ApplicationId",
                table: "trnAddressDetails",
                column: "ApplicationId",
                principalTable: "trnApplications",
                principalColumn: "ApplicationId");

            migrationBuilder.AddForeignKey(
                name: "FK_trnAddressDetails_trnClaim_ClaimApplicationId",
                table: "trnAddressDetails",
                column: "ClaimApplicationId",
                principalTable: "trnClaim",
                principalColumn: "ApplicationId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_trnAddressDetails_trnApplications_ApplicationId",
                table: "trnAddressDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_trnAddressDetails_trnClaim_ClaimApplicationId",
                table: "trnAddressDetails");

            migrationBuilder.DropIndex(
                name: "IX_trnAddressDetails_ClaimApplicationId",
                table: "trnAddressDetails");

            migrationBuilder.DropCheckConstraint(
                name: "CK_trnAddressDetails_Application",
                table: "trnAddressDetails");


            migrationBuilder.DropColumn(
                name: "ClaimApplicationId",
                table: "trnAddressDetails");

            migrationBuilder.AlterColumn<string>(
                name: "PropertyHolderName",
                table: "trnPropertyRenovation",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "AddressOfProperty",
                table: "trnPropertyRenovation",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "PCA_modelName",
                table: "trnPCA",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "PCA_companyName",
                table: "trnPCA",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "NameOfChild",
                table: "trnMarriageward",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "PropertySeller",
                table: "trnHBA",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(250)",
                oldMaxLength: 250);

            migrationBuilder.AlterColumn<string>(
                name: "PropertyAddress",
                table: "trnHBA",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(250)",
                oldMaxLength: 250);

            migrationBuilder.AlterColumn<string>(
                name: "CollegeInstitution",
                table: "trnEducationDetails",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "ChildName",
                table: "trnEducationDetails",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "ModelName",
                table: "trnCar",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "DrivingLicenseNo",
                table: "trnCar",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "CompanyName",
                table: "trnCar",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);


            migrationBuilder.AlterColumn<int>(
                name: "ApplicationId",
                table: "trnAddressDetails",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_trnAddressDetails_trnApplications_ApplicationId",
                table: "trnAddressDetails",
                column: "ApplicationId",
                principalTable: "trnApplications",
                principalColumn: "ApplicationId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
