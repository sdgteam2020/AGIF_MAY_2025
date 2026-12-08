using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataTransferObject.Model
{
    public class AddressDetailsModel
    {
        [Key]
        public int AddressId { get; set; }

        // Online Application Foreign Key
        public int? ApplicationId { get; set; }
        [ForeignKey("ApplicationId")]
        public CommonDataModel? CommonDataModels { get; set; }


        // Claim Application Foreign Key
        public int? ClaimApplicationId { get; set; }

        [ForeignKey(nameof(ClaimApplicationId))]
        public ClaimCommonModel? ClaimCommonModels { get; set; }

        [Required(ErrorMessage = "Village/Town is required.")]
        [StringLength(100, ErrorMessage = "Village/Town can't be longer than 100 characters.")]
        public string? Vill_Town { get; set; }

        [Required(ErrorMessage = "Post Office is required.")]
        [StringLength(100, ErrorMessage = "Post Office can't be longer than 100 characters.")]
        public string? PostOffice { get; set; }

        [Required(ErrorMessage = "District is required.")]
        public int Distt { get; set; }
        [ForeignKey("Distt")]
        public MDist? MDist { get; set; }


        [Required(ErrorMessage = "State is required.")]
        public int State { get; set; }
        [ForeignKey("State")]
        public MState? MState { get; set; }

        [Required(ErrorMessage = "Zip Code is required.")]
        [StringLength(6, ErrorMessage = "Zip Code can't be longer than 6 characters.")]
        public string? Code { get; set; }
        [Required]
        [DataType(DataType.Date)]
        [Column(TypeName = "datetime2")]
        public DateTime? UpdatedOn { get; set; } = DateTime.Now;

    }
}
