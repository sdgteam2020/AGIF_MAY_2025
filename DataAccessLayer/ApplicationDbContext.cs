using DataTransferObject.Identitytable;
using DataTransferObject.Model;
using DataTransferObject.Request;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Internal;
using Microsoft.EntityFrameworkCore.Migrations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection.Emit;
using System.Text;
using System.Threading.Tasks;

namespace DataAccessLayer
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser, ApplicationRole, int>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        { }

        public virtual DbSet<MAppointment> MAppointments { get; set; }
        public virtual DbSet<MUnit> MUnits { get; set; }
        public virtual DbSet<MRank> MRanks { get; set; }
        public virtual DbSet<ErrorLog> ErrorLogs { get; set; }
        public virtual DbSet<MExceptionType> MExceptionTypes { get; set; }
        public virtual DbSet<MApplicationType> MApplicationTypes { get; set; }
        public virtual DbSet<MApplicantType> MApplicantTypes { get; set; }
        public virtual DbSet<MArmyPrefix> MArmyPrefixes { get; set; }
        public virtual DbSet<MRegtCorps> MRegtCorps { get; set; }
        public virtual DbSet<MArmyPostOffice> MArmyPostOffices { get; set; }
        public virtual DbSet<MLoanFreq> MLoanFreqs { get; set; }
        public virtual DbSet<MLoanType> MLoanTypes { get; set; }
        public virtual DbSet<UserProfile> UserProfiles { get; set; }
        public virtual DbSet<UserMapping> trnUserMappings { get; set; }

        public virtual DbSet<CarApplicationModel> trnCar { get; set; }

        public virtual DbSet<PCAApplicationModel> trnPCA { get; set; }

        public virtual DbSet<HBAApplicationModel> trnHBA { get; set; }

        public virtual DbSet<CommonDataModel> trnApplications { get; set; }

        public virtual DbSet<DocumentUpload> trnDocumentUpload { get; set; }
        public virtual DbSet<MStatusTable> StatusTable { get; set; }
        public virtual DbSet<DigitalSignRecords> trnDigitalSignRecords { get; set; }
        public virtual DbSet<TrnFwd> TrnFwd { get; set; }
        public virtual DbSet<TrnFwdCO> TrnFwdCO { get; set; }

        public virtual DbSet<WithdrawalPurpose> WithdrawalPurpose { get; set; }

        public virtual DbSet<ClaimCommonModel> trnClaim { get; set; }

        public virtual DbSet<EducationDetailsModel> trnEducationDetails { get; set; }

        public virtual DbSet<MarriagewardModel> trnMarriageward { get; set; }

        public virtual DbSet<PropertyRenovationModel> trnPropertyRenovation { get; set; }


        public virtual DbSet<ClaimDocumentUpload> trnClaimDocumentUpload { get; set; }

        public virtual DbSet<TrnStatusCounter> TrnStatusCounter { get; set; }

        public virtual DbSet<MAgeMapping> MAgeMapping { get; set; }
        public virtual DbSet<MVehType> MVehType { get; set; }

        public virtual DbSet<AddressDetailsModel> trnAddressDetails { get; set; }
        public virtual DbSet<AccountDetailsModel> trnAccountDetails { get; set; }

        //public virtual DbSet<ClaimAddressDetailsModel> trnClaimAddressDetails { get; set; }

        //public virtual DbSet<ClaimAccountDetailsModel> trnClaimAccountDetails { get; set; }

        //public virtual DbSet<ClaimDigitalSignRecords> trnClaimDigitalSignRecords { get; set; }

        public virtual DbSet<TrnClaimStatusCounter> TrnClaimStatusCounter { get; set; }
        public virtual DbSet<TrnApprovedLog> TrnApprovedLogs { get; set; }

        public virtual DbSet<InvestmentChange_JCO_OR> TrnInvestmentChange_JCO_OR { get; set; }

        public virtual DbSet<BonusJCO_OR> TrnBonusJCO_OR { get; set; }

        public virtual DbSet<InvestmentChange_Officers> TrnInvestmentChange_Officers { get; set; }
        public virtual DbSet<trnLoginLog>TrnLoginLogs { get; set; }

        public virtual DbSet<BonusOfficers> TrnBonusOfficers { get; set; }
        public virtual DbSet<MState> MState { get; set; }
        public virtual DbSet<MDist> MDist { get; set; }
        public virtual DbSet<MBank> MBank { get; set; }
        public virtual DbSet<HitCounter> HitCounters { get; set; }
        public virtual DbSet<MIpAddress> MIpAddresses { get; set; }
        protected override void OnModelCreating(ModelBuilder builder)
        {
            builder.Entity<CommonDataModel>()
                .HasOne<MUnit>()
                .WithMany()
                .HasForeignKey(a => a.PresentUnit)
                .HasPrincipalKey(u => u.UnitId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_trnApplications_MUnits_PresentUnit");


            builder.Entity<ClaimCommonModel>()
            .HasOne(x => x.MUnitsPresent)   // ← Specify the nav property
            .WithMany()
            .HasForeignKey(x => x.PresentUnit)
            .HasPrincipalKey(x => x.UnitId)
            .OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_trnClaim_MUnits_PresentUnit");


            builder.Entity<MExceptionType>()
                .HasKey(x => x.ExceptionTypeId);

            builder.Entity<MExceptionType>()
                .HasIndex(x => x.ExceptionTypeName)
                .IsUnique();

            builder.Entity<ErrorLog>()
                .HasOne(x => x.MExceptionType)
                .WithMany(x => x.ErrorLogs)
                .HasForeignKey(x => x.ExceptionTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            // ==============================================
            // COMMON APPLICATION ADDRESS RELATIONSHIP
            // ==============================================

            builder.Entity<AddressDetailsModel>()
                .HasOne(x => x.CommonDataModels)
                .WithMany()
                .HasForeignKey(x => x.ApplicationId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_trnAddressDetails_trnApplications_ApplicationId");

            // ==============================================
            // CLAIM APPLICATION ADDRESS RELATIONSHIP
            // ==============================================

            builder.Entity<AddressDetailsModel>()
                .HasOne(x => x.ClaimCommonModels)
                .WithMany()
                .HasForeignKey(x => x.ClaimApplicationId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_trnAddressDetails_trnClaim_ClaimApplicationId");

            // ==============================================
            // ADDRESS CHECK CONSTRAINT
            // ==============================================

            builder.Entity<AddressDetailsModel>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_trnAddressDetails_Application",
                    @"([ApplicationId] IS NOT NULL AND [ClaimApplicationId] IS NULL)
            OR
            ([ApplicationId] IS NULL AND [ClaimApplicationId] IS NOT NULL)"
                ));

            // ==============================================
            // COMMON APPLICATION ACCOUNT RELATIONSHIP
            // ==============================================

            builder.Entity<AccountDetailsModel>()
                .HasOne(x => x.CommonDataModels)
                .WithMany()
                .HasForeignKey(x => x.ApplicationId)
                .HasPrincipalKey(x => x.ApplicationId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_trnAccountDetails_trnApplications_ApplicationId");

            // ==============================================
            // CLAIM APPLICATION ACCOUNT RELATIONSHIP
            // ==============================================

            builder.Entity<AccountDetailsModel>()
                .HasOne(x => x.ClaimCommonModels)
                .WithMany()
                .HasForeignKey(x => x.ClaimApplicationId)
                .HasPrincipalKey(x => x.ApplicationId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_trnAccountDetails_trnClaim_ClaimApplicationId");

            // ==============================================
            // ACCOUNT CHECK CONSTRAINT
            // ==============================================

            builder.Entity<AccountDetailsModel>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_trnAccountDetails_Application",
                    @"([ApplicationId] IS NOT NULL AND [ClaimApplicationId] IS NULL)
        OR
        ([ApplicationId] IS NULL AND [ClaimApplicationId] IS NOT NULL)"
                ));

            base.OnModelCreating(builder);

            builder.Entity<ApplicationUser>()
                .Ignore(x => x.TwoFactorEnabled);

            builder.Entity<ApplicationUser>()
                .Ignore(x => x.PhoneNumberConfirmed);

            builder.Entity<ApplicationUser>()
                .Ignore(x => x.EmailConfirmed);

        }
    }

}
