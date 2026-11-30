const getSecretKey = () => $('#spanhdns').text().trim() || "";

$(document).ready(function () {
    maturityInfo();
    expandAccordions();
    confirmAccountNo();
    loadDropdown();
    enableDisablePromotionDate();
    Inputmask().mask(document.querySelectorAll("input"));
    EnableDisablePCDA();
    EnableDisableCivilPostalAdd();
    handleSubmitClick();
    ExtensionOfServiceAccess();
    resetCivilPostalAddress();
    resetFieldsOnRankRegtChange();
    findDataWithArmyNumber();
    findDataWithApplicationId();
    callingCommonFunctions();
    preMatureRetirement();
    BindDropDown();
    setupRealTimeValidation();
    accordionAutoOpenClose();

    const errorElement = document.getElementById("serverValidationError");

    if (errorElement) {
        const message = errorElement.dataset.message;

        if (message) {
            Swal.fire({
                icon: "error",
                title: "Application Submission Failed",
                text: message,
                confirmButtonText: "OK"
            });
        }
    }
});

function callingCommonFunctions() {
    $(document).on("input", ".js-valindata", function () {
        ValInDataNo(this);
    });

    $(document).on("change", ".js-setsuffix", function () {
        SetSuffixLetter(this);
    });

    $(document).on("change", ".js-setregcorp", function () {
        if ($(this).val()) {
            fetchPCDA_PAO();
        } else {
            $('#pcda_pao').val("");
        }
    });


    $(document).on("input", ".js-format-date", function () {
        formatDate(this);
    });


    $(document).on("change", ".js-monthpicker-date", function () {
        validateDateFormat(this);
    });


    $(document).on("change", "#dateOfPromotion", function () {
        updateRetDateOnPromotionDateSelection();
    });


    $(document).on("change", ".js-doc-change", function () {
        validateDateFormat(this);
        calculateYearDifference();
    });

    $("#ExtnOfService").on("change blur", function () {
        extensionOfService();
        ExtensionOfServiceAccess();
    });

    $("#aadharCardNo").on("input", function () {
        formatAadhar(this);
    });

    $("#txtApplicantName").on("input", function () {
        ValInDataLetter(this);
    });

    $("#mobileNo").on("input", function () {
        ValInDataNo(this);
    });

    //$("#mobileNo").on("blur", function () {
    //    verifyMobileNo(this);
    //});

    $(".js-unit-pin").on("input change", function (e) {

        ValInDataNo(this);

        if (e.type === "change") {
            let isValid = validateUnitPin(this);

            if (isValid === false) {
                $(this).val("");     // CLEAR VALUE
            }
        }
    });

    $("#salaryAcctNo").on("input change", function (e) {

        ValInDataNo(this);

        if (e.type === "change") {
            let isValid = validateAccountNo(this);

            if (isValid === false) {
                $(this).val("");  // CLEAR if invalid
            }
        }
    });

    $("#confirmSalaryAcctNo").on("input", function (e) {
        ValInDataNo(this);
    });


    $('.remove-btn').on('click', function () {
        removeLoanForm();
    });

    $("#AmountOfWithdrawalRequired , #TotalExpenditure, #EstimatedCost").on("input", function (e) {
        formatIndianNumber(this);
    });

    $("#emailId").on("input", function () {
        if (this.value.length > 60) {
            this.value = this.value.substring(0, 60);
        }
    });

    $("#txtApplicantName,#txtChildName,#txtNameOfChild,#PropertyHolderName").on("input", function () {
        if (this.value.length > 20) {
            this.value = this.value.substring(0, 20);
        }
    });

    $("#AddressOfProperty").on("input", function () {
        if (this.value.length > 100) {
            this.value = this.value.substring(0, 100);
        }
    });

    $("#mobileNo").on("input", function () {
        if (this.value.length > 10) {
            this.value = this.value.substring(0, 10);
        }
    });
    $("#armyNumber,#oldArmyNo").on("input", function () {
        if (this.value.length > 8) {
            this.value = this.value.substring(0, 8);
        }
    });


    $("#AgeOfWard").on("input", function () {
        if (this.value.length > 2) {
            this.value = this.value.substring(0, 2);
        }
    });

    $("#unitSearchInput").on("input", function () {

        // Allow only alphabets and numbers
        this.value = this.value.replace(/[^a-zA-Z0-9]/g, "");

        // Maximum 15 characters
        if (this.value.length > 15) {
            this.value = this.value.substring(0, 15);
        }

    });

    $("#NameOfcollege").on("input", function () {
        if (this.value.length > 50) {
            this.value = this.value.substring(0, 50);
        }
    });

    $("#AmountOfWithdrawalRequired,#TotalExpenditure,#EstimatedCost").on("input", function () {
        if (this.value.length > 10) {
            this.value = this.value.substring(0, 10);
        }
    });
}

function resetCivilPostalAddress() {
    $('#armyPostOffice').on('change', function () {
        $('#civilPostalAddress').val("");
    });
}
$('#addLoanButton').hide();


function resetFieldsOnRankRegtChange() {
    $('#ddlrank, #regtCorps,#armyPrefix').on('change', function () {
        $('#dateOfPromotion,#dateOfRetirement, #dateOfBirth,#dateOfCommission, #totalService, #residualService, #totalResidualMonth, #HBA_EMI_Eligible,#HBA_Amt_Eligible_for_loan,#HBA_Amount_Applied_For_Loan,#HBA_EMI_Applied,#HBA_approxEMIAmount,#HBA_approxDisbursementAmt,#propertyCost,#CA_Amt_Eligible_for_loan,#CA_EMI_Eligible,#CA_Amount_Applied_For_Loan,#CA_EMI_Applied,#CA_approxEMIAmount,#CA_approxDisbursementAmt,#vehicleCost,#PCA_Amt_Eligible_for_loan,#PCA_EMI_Eligible,#PCA_Amount_Applied_For_Loan,#PCA_EMI_Applied,#PCA_approxEMIAmount,#PCA_approxDisbursementAmt,#computerCost').val('');
    });
}

$('#loanType').change(function () {
    showLoanTypeFields($(this).val());
});

$('#loanFormContainer').on('input change', 'input, select', function () {
    checkFieldsForLoan();
});
$('#showLoanFormButton').on('click', function () {
    $('#addLoanSection').hide();         // Hide the loan section
    $('#loanFormContainer').removeClass('d-none');
    resetLoanForm();                     // Call function to reset the loan form
});

function removeLoanForm() {
    $('#addLoanSection').show();
    $('#loanFormContainer').addClass('d-none');
    resetLoanForm();
}

function resetLoanForm() {
    $('#loanType').val('');
    $('.loan-type-section').hide();
    $('#addLoanButton').hide().prop('disabled', true);
}


function isLoanTypeAlreadyAdded(loanType) {
    let isAlreadyAdded = false;

    $('#loanGrid tbody tr').each(function () {
        const rowLoanType = $(this).attr('data-loan-type');
        if (rowLoanType === loanType) {
            isAlreadyAdded = true;
            return false; // Break the loop
        }
    });

    return isAlreadyAdded;
}

function showLoanTypeFields(loanType) {
    $('.loan-type-section').hide();

    if (loanType) {
        if (isLoanTypeAlreadyAdded(loanType)) {
            const loanTypeNames = {
                'hba': 'House Building Advance (HBA)',
                'hra': 'House Repair Advance (HRA)',
                'ca': 'Computer Advance (CA)',
                'pca': 'Personal Computer Advance (PCA)'
            };

            alert(`${loanTypeNames[loanType]} has already been added. Only one entry per loan type is allowed.`);
            $('#loanType').val(''); // Reset selection
            $('#addLoanButton').hide();

            return;
        }

        $('#' + loanType + 'Fields').show();
        $('#addLoanButton').show();
        checkFieldsForLoan();
    } else {
        $('#addLoanButton').hide();

    }
}


function checkFieldsForLoan() {
    const loanType = $('#loanType').val();
    if (!loanType) {
        $('#addLoanButton').prop('disabled', true);
        return;
    }

    let allFieldsFilled = true;
    const requiredFields = [
        loanType + 'Date',
        loanType + 'Duration',
        loanType + 'Amount'
    ];

    requiredFields.forEach(fieldId => {
        if (!$('#' + fieldId).val().trim()) {
            allFieldsFilled = false;
        }
    });

    $('#addLoanButton').prop('disabled', !allFieldsFilled);
}
function removeLoanRow(button) {
    $(button).closest('tr').remove();

    if ($('#loanGrid tbody tr').length === 0) {
        $('#loanGridContainer').addClass('d-none');
    }

    updateLoanTypeDropdown();
}

$('#addLoanButton').on('click', function () {
    addLoanToGrid();
});
function addLoanToGrid() {
    const loanType = $('#loanType').val();
    
        if (isLoanTypeAlreadyAdded(loanType)) {
            const loanTypeNames = {
                'hba': 'House Building Advance (HBA)',
                'hra': 'House Repair Advance (HRA)',
                'ca': 'Computer Advance (CA)',
                'pca': 'Personal Computer Advance (PCA)'
            };

            showErrorMessage(`${loanTypeNames[loanType]} has already been added. Only one entry per loan type is allowed.`);
            return;
        }

        const loanDate = $('#' + loanType + 'Date').val();
        const loanDuration = $('#' + loanType + 'Duration').val();
        const loanAmount = $('#' + loanType + 'Amount').val();

        if (!validateLoanData(loanType, loanDate, loanDuration, loanAmount)) {
            return;
        }

        const loanTypeNames = {
            'hba': 'HBA (House Building Advance)',
            'hra': 'HRA (House Repair Advance)',
            'ca': 'CA (Computer Advance)',
            'pca': 'PCA (Personal Computer Advance)'
        };

        const newRow = `
        <tr data-loan-type="${loanType}">
            <td>${loanTypeNames[loanType]}</td>
            <td>${formatDateofloan(loanDate)}</td>
            <td>${loanDuration} months</td>
            <td>₹${formatAmount(loanAmount)}</td>
            <td><button type="button" class="btn btn-danger btn-sm" onclick="removeLoanRow(this)">Remove</button></td>
        </tr>
    `;

        $('#loanGrid tbody').append(newRow);
        $('#loanGridContainer').removeClass('d-none');
        $('#loanGrid').removeClass('d-none');

        updateLoanTypeDropdown();

        resetLoanForm();
    
}

function validateLoanData(loanType, date, duration, amount) {
    const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/; // Matches yyyy-dd-mm format

    if (!datePattern.test(date)) {
        showErrorMessage('Invalid date format. Please use dd-mm-yyyy.');
        return false;
    }

    const parts = date.split('-'); // Split into [yyyy, dd, mm]
    const year = parts[0];
    const day = parts[2]; // day
    const month = parts[1]; // month

    const validDateString = `${year}-${month}-${day}`;
    const loanDate = new Date(validDateString);

    if (loanDate.getDate() !== parseInt(day) || loanDate.getMonth() + 1 !== parseInt(month) || loanDate.getFullYear() !== parseInt(year)) {
        showErrorMessage('Invalid date. Please enter a valid day, month, and year.');
        return false;
    }

    const currentDate = new Date();
    const minDate = new Date('1900-01-01');

    if (loanDate > currentDate) {
        showErrorMessage('Loan date cannot be in the future.');
        return false;
    }

    if (loanDate < minDate) {
        showErrorMessage('Invalid Date');
        return false;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0 || amountNum > 10000000) {
        showErrorMessage('Please enter a valid amount (₹1 - ₹1,00,00,000).');
        return false;
    }

    return true;
}



function formatDateofloan(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function formatAmount(amount) {
    return parseFloat(amount).toLocaleString('en-IN');
}

function updateLoanTypeDropdown() {
    const addedLoanTypes = [];

    $('#loanGrid tbody tr').each(function () {
        const loanTypeAttr = $(this).attr('data-loan-type');
        if (loanTypeAttr) {
            addedLoanTypes.push(loanTypeAttr);
        }
    });

    const originalTexts = {
        'hba': 'HBA (House Building Advance)',
        'hra': 'HRA (House Repair Advance)',
        'ca': 'CA (Computer Advance)',
        'pca': 'PCA (Personal Computer Advance)'
    };

    $('#loanType option').each(function () {
        const optionValue = $(this).val();

        if (optionValue && originalTexts[optionValue]) {
            if (addedLoanTypes.includes(optionValue)) {
                $(this).prop('disabled', true).text(originalTexts[optionValue] + ' (Already Added)');
                $('#' + optionValue + '_Loan').val(true);
            } else {
                $(this).prop('disabled', false).text(originalTexts[optionValue]);
                $('#' + optionValue + '_Loan').val(false);
            }
        }
    });
}

function expandAccordions() {

    const $toggleButton = $('#toggleAll');

    $toggleButton.on('click', function () {

        const isExpanding = $toggleButton.text().trim() === 'Expand All';

        $('.accordion-collapse').each(function () {
            const collapse = bootstrap.Collapse.getOrCreateInstance(this);

            if (isExpanding) {
                collapse.show();
            } else {
                collapse.hide();
            }
        });

        $toggleButton.text(
            isExpanding ? 'Collapse All' : 'Expand All'
        );
    });

    function updateToggleButtonText() {
        const total = $('.accordion-collapse').length;
        const open = $('.accordion-collapse.show').length;

        $toggleButton.text(
            total === open ? 'Collapse All' : 'Expand All'
        );
    }

    $('.accordion-collapse').on(
        'shown.bs.collapse hidden.bs.collapse',
        updateToggleButtonText
    );

    updateToggleButtonText();
}
function formatAadhar(input) {
    let value = input.value.replace(/\D/g, '');
    value = value.substring(0, 12);
    let formattedValue = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formattedValue += '-';
        }
        formattedValue += value[i];
    }
    input.value = formattedValue;
}



function BindDropDown() {
    const armyNumber = $('#armyNumber').val().trim();
    if (armyNumber) {
        setTimeout(function () {

            $('#ddlrank').val($('#ddlrank').data('rank-prefix')).addClass("d-none").trigger('change');

            $('#armyPrefix').val($('#armyPrefix').data('army-prefix')).addClass("d-none").trigger('change');

            $('#oldArmyPrefix').val($('#oldArmyPrefix').data('oldarmy-prefix')).addClass("d-none").trigger('change');

            $('#regtCorps').val($('#regtCorps').data('regt-prefix')).addClass("d-none").trigger('change');

            $('#armyPostOffice').val($('#armyPostOffice').data('armypost-prefix')).addClass("d-none").trigger('change');

            $('#stateDropdown').val($('#stateDropdown').data('state-prefix')).addClass("d-none").trigger('change');

            $('#BankId').val($('#BankId').data('bank-id')).addClass("d-none").trigger('change');

        }, 1000);



        const selectedDistrict = $('#districtDropdown').data('district-prefix');
        setTimeout(function () {
            $('#districtDropdown').val(selectedDistrict).addClass("d-none").trigger('change');
        }, 2000);

        var unitId = $("input[name='ClaimCommonData.PresentUnit']").val();
        var ParentUnitId = $("input[name='ClaimCommonData.ParentUnit']").val();

        if (unitId && unitId != "0") {

            $.ajax({
                url: '/Account/GetUnitById',
                type: 'POST',
                data: { UnitId: unitId },
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (data) {
                    $("#PresenttxtUnit").val(data);
                }
            });

        }

        if (ParentUnitId && ParentUnitId != "0") {

            $.ajax({
                url: '/Account/GetUnitById',
                type: 'POST',
                data: { UnitId: ParentUnitId },
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (data) {
                    $("#ParenttxtUnit").val(data);
                }
            });

        }


    }
}

//function BindDropDown() {

//    setTimeout(function () {

//        SetDropDownValue('#ddlrank', 'rank-prefix');
//        SetDropDownValue('#armyPrefix', 'army-prefix');
//        SetDropDownValue('#oldArmyPrefix', 'oldarmy-prefix');
//        SetDropDownValue('#regtCorps', 'regt-prefix');
//        SetDropDownValue('#armyPostOffice', 'armypost-prefix');
//        SetDropDownValue('#stateDropdown', 'state-prefix');
//        SetDropDownValue('#BankId', 'bank-id');

//    }, 1000);

//    setTimeout(function () {
//        SetDropDownValue('#districtDropdown', 'district-prefix');
//    }, 2000);
//}
//function SetDropDownValue(selector, dataKey) {

//    var element = $(selector);
//    var wasHidden = element.hasClass('d-none');

//    if (wasHidden) {
//        element.removeClass('d-none');
//    }

//    element.val(element.data(dataKey)).trigger('change');

//    if (wasHidden) {
//        element.addClass('d-none');
//    }
//}

function loadDropdown() {

    const loanTypeFromInput = document.getElementById('Category')?.value || null;
    const loanType = loanTypeFromInput;

    const applicantCategoryFromInput = document.getElementById('Purpose')?.value || null;
    const applicantCategory = applicantCategoryFromInput;

    const armyPrefixValue = $('#armyPrefix').data('army-prefix');
    const OldArmyPrefixvalue = $('#oldArmyPrefix').data('oldarmy-prefix');
    const Rank = $('#ddlrank').data('rank-prefix');
    const regtcorps = $('#regtCorps').data('regt-prefix');
    const parentunit = $('#parentUnit').data('parent-prefix');
    const presentunit = $('#presentUnit').data('present-prefix');
    const Armypostoffice = $('#armyPostOffice').data('armypost-prefix');
    const selectedState = $('#stateDropdown').data('state-prefix');
    const selectedDistrict = $('#districtDropdown').data('district-prefix');
    const BankName = $('#BankId').data('bank-id');

    // Load state using same mMsater pattern as other dropdowns
    mMsater(selectedState, "stateDropdown", 21, 0);

    if (loanType == 1) {
        mMsater(armyPrefixValue, "armyPrefix", 9, 0);
        mMsater(Rank, "ddlrank", 3, 0);
    }
    else if (loanType == 2) {
        mMsater(armyPrefixValue, "armyPrefix", 10, 0);
        mMsater(Rank, "ddlrank", 4, 0);
    }
    else if (loanType == 3) {
        mMsater(armyPrefixValue, "armyPrefix", 11, 0);
        mMsater(Rank, "ddlrank", 13, 0);
    }
    

    mMsater(regtcorps, "regtCorps", 8, 0);
    mMsater(parentunit, "parentUnit", 2, 0);
    mMsater(presentunit, "presentUnit", 2, 0);
    mMsater(Armypostoffice, "armyPostOffice", 14, 0);
    mMsater(OldArmyPrefixvalue, "oldArmyPrefix", 7, 0);
    if (selectedState && parseInt(selectedState) > 0) {
        mMsater(selectedDistrict, "districtDropdown", 22, parseInt(selectedState));
    }
    mMsater(BankName, "BankId", 23, 0);

}
$(document).on('change', '#stateDropdown', function () {
    const stateId = parseInt($(this).val()) || 0;
    mMsater('', "districtDropdown", 22, stateId); // empty sectid = no pre-selection
});

function confirmAccountNo() {
    $('#confirmSalaryAcctNo').change(function () {
        const accountNo = $('#salaryAcctNo').val();
        const reEnterAccountNo = $('#confirmSalaryAcctNo').val();

        if (accountNo !== reEnterAccountNo) {
            Swal.fire({
                title: "Alert",
                text: "You Salary Account No is mismatch",
                icon: "warning"
            }).then(() => {
                $('#confirmSalaryAcctNo').val("");
                $('#confirmSalaryAcctNo').focus();
            });
        }
    });
}

function SetSuffixLetter(obj) {
    const fixed = "98765432";
    let ArmyNumber = $(obj).val();
    let arr1 = ArmyNumber.split('');
    const arr2 = fixed.split('');

    const len = arr2.length - arr1.length;
    if (len === 1) {
        ArmyNumber = "0" + ArmyNumber;
    } else if (len === 2) {
        ArmyNumber = "00" + ArmyNumber;
    } else if (len === 3) {
        ArmyNumber = "000" + ArmyNumber;
    } else if (len === 4) {
        ArmyNumber = "0000" + ArmyNumber;
    } else if (len === 5) {
        ArmyNumber = "00000" + ArmyNumber;
    } else if (len === 6) {
        ArmyNumber = "000000" + ArmyNumber;
    } else if (len === 7) {
        ArmyNumber = "0000000" + ArmyNumber;
    }

    arr1 = ArmyNumber.split('');
    let total = 0;
    for (let i = 0; i < arr1.length; i++) {
        const val1 = arr1[i];
        const val2 = arr2[i];
        total += parseInt(val1) * parseInt(val2);
    }

    const rem = total % 11;
    let Sletter = '';
    switch (rem.toString()) {
        case '0':
            Sletter = 'A'; break;
        case '1':
            Sletter = 'F'; break;
        case '2':
            Sletter = 'H'; break;
        case '3':
            Sletter = 'K'; break;
        case '4':
            Sletter = 'L'; break;
        case '5':
            Sletter = 'M'; break;
        case '6':
            Sletter = 'N'; break;
        case '7':
            Sletter = 'P'; break;
        case '8':
            Sletter = 'W'; break;
        case '9':
            Sletter = 'X'; break;
        case '10':
            Sletter = 'Y'; break;
    }

    const sourceId = $(obj).attr('id');
    let targetSuffixId;

    if (sourceId === 'armyNumber') {
        targetSuffixId = 'txtSuffix';
    } else if (sourceId === 'oldArmyNo') {
        targetSuffixId = 'txtOldSuffix';
    }

    $("#" + targetSuffixId).val(Sletter);
    setOutlineActive(targetSuffixId);
}

function getApplicantDetalis() {
    const armyNumber = $("#armyPrefix").val();
    const Prefix = $("#armyNumber").val();
    const Suffix = $("#txtSuffix").val();
    const appType = parseInt($("#Purpose").val(), 10);

    $.ajax({
        type: "Post",
        url: "/Claim/CheckExistUser",
        data: { armyNumber: armyNumber, Prefix: Prefix, Suffix: Suffix, appType: appType },
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (data) {
            if (data.exists) {
                Swal.fire({
                    title: "You Have Already applied for Maturity.",
                    text: "Would you like to apply for a new Maturity?",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonColor: "#3085d6",
                    cancelButtonColor: "#d33",
                    confirmButtonText: "Yes"
                }).then((result) => {
                    if (result.isConfirmed) {
                        DeleteConfirmation();
                    }
                });
            }
        },
        error: function () {
            alert("Data not loaded!");
        }
    });
}


function DeleteConfirmation() {
    Swal.fire({
        title: "Previous Maturity data deleted !",
        text: "your previous Maturity data will be deleted permanently !",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes"
    }).then((result) => {
        if (result.isConfirmed) {
            DeleteExistingLoan();
        }
    });
}

function DeleteExistingLoan() {
    const armyNumber = $("#armyPrefix").val();
    const Prefix = $("#armyNumber").val();
    const Suffix = $("#txtSuffix").val();
    const appType = parseInt($("#Purpose").val(), 10);
    $.ajax({
        type: "POST",
        url: "/Claim/DeleteExistingLoan",
        data: { armyNumber: armyNumber, Prefix: Prefix, Suffix: Suffix, appType: appType },
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (data) {
            if (data.exists) {
                Swal.fire({
                    position: "top-end",
                    icon: "success",
                    title: "Deleted! Please Apply Again!",
                    showConfirmButton: false,
                    timer: 3000
                });
            }
        },
        error: function () {
            alert("Data Not loaded!")
        }
    });
}

function calculateDifferenceBetweenDOBAndDOC(doc) {
    const dob = $('#dateOfBirth').val();
    if (!dob) {
       // alert("Please select a Date of Birth.");
        return;
    }
    const dateOfBirth = new Date(my_date(dob));
    const dateOfCommission = new Date(my_date(doc));
    if (dateOfCommission < dateOfBirth) {
        Swal.fire({
            title: 'Warning!',
            text: 'Date of Commission Cannot Be Earlier Than Date of Birth.',
            icon: 'warning'
        }).then(() => {
            $('#dateOfCommission').val("");
            $('#dateOfBirth').val("");
            $('#totalService').val("");
            $('#residualService').val("");
            $('#dateOfRetirement').val("");
        });
        return;
    }
    const today = new Date(); // current date

    const minCompletionDate = addYears(dateOfCommission, 15);

    if (today < minCompletionDate) {
        Swal.fire({
            title: 'Warning!',
            text: `Minimum 15 years of service required. Please check the Date of Birth and Date of Commission.`,
            icon: 'warning',
            confirmButtonText: 'OK'
        }).then(() => {
            $('#dateOfRetirement').val("");
            window.location.href = '/Claim/MaturityLoanType';
        });
        return false;
    }

    return true; // valid service length

}

function addYears(date, years) {
    const d = new Date(date.getTime());
    const m = d.getMonth();
    d.setFullYear(d.getFullYear() + years);

    if (m === 1 && date.getDate() === 29 && d.getMonth() !== 1) {
        d.setMonth(1, 28);
    }
    return d;
}
function calculateYearDifference() {
    const value = $('#dateOfCommission').val();

    if (!value) {
       //alert("Please select a Date of Commission.");
       return;
    }
    calculateDifferenceBetweenDOBAndDOC(value);
    const commissionDate = new Date(my_date(value));
    const today = new Date();

    let years = today.getFullYear() - commissionDate.getFullYear();

    const hasNotHadAnniversaryThisYear =
        today.getMonth() < commissionDate.getMonth() ||
        (today.getMonth() === commissionDate.getMonth() && today.getDate() < commissionDate.getDate());

    if (hasNotHadAnniversaryThisYear) {
        years--;
    }
    $('#totalService').val(years);
    setOutlineActive("totalService");
    return years;
}
const globleRetirementDate = {};


$('.monthPicker').datepicker({
    changeMonth: true,
    changeYear: true,
    showButtonPanel: true,
    dateFormat: 'dd/mm/yy',
    maxDate: 0, // Restrict to today and past dates only
    yearRange: "1900:+0", // Years from 1900 to current year
    defaultDate: null,

    onSelect: function (dateText, inst) {
        const dt = $(this).val();

        formatDate(this);
        validateDateFormat(this);

        const newdt = new Date(my_date(dt));
        newdt.setFullYear(newdt.getFullYear() + 18);

        $(this).trigger('change');
        setOutlineActive(this.id);
        $(this).siblings('.form-label').addClass('active');

    },

    beforeShowDay: function (date) {
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return [date <= today];
    }
});


$('.DocPicker').datepicker({
    changeMonth: true,
    changeYear: true,
    showButtonPanel: true,
    dateFormat: 'dd/mm/yy',
    maxDate: 0, // This restricts to today and past dates only (no future dates)
    yearRange: "1900:+0", // Allow years from 1900 to current year only
    defaultDate: null, // Default to today
 

    onSelect: function (dateText, inst) {
        const dt = $('#dateOfCommission').val();

        formatDate(this); // Ensure the function formats the date
        validateDateFormat(this); // Ensure validation is handled
        calculateYearDifference(); // Calculate the year difference (if needed)

        const newdt = new Date(my_date(dt));
        newdt.setFullYear(newdt.getFullYear() + 18);
        
        $(this).trigger('change');
        setOutlineActive(this.id);
        $(this).siblings('.form-label').addClass('active');
    }
    
});
$('.DopPicker').datepicker({
    changeMonth: true,
    changeYear: true,
    showButtonPanel: true,
    dateFormat: 'dd/mm/yy',
    yearRange: "1900:2100", // Allow years from 1900 to current year only
    defaultDate: null, // Default to today
   
    onSelect: function (dateText, inst) {
        const dt = $('#dateOfPromotion').val();

        formatDate(this); // Ensure the function formats the date
        updateRetDateOnPromotionDateSelection(); // Calculate the year difference (if needed)

        const newdt = new Date(my_date(dt));
        newdt.setFullYear(newdt.getFullYear() + 18);

        $(this).trigger('change');
        setOutlineActive(this.id);
        $(this).siblings('.form-label').addClass('active');
    }
   
});
$('.DOPartIIPicker').datepicker({
    changeMonth: true,
    changeYear: true,
    showButtonPanel: true,
    dateFormat: 'dd/mm/yy',
    yearRange: "1900:2100", // Allow years from 1900 to current year only
    defaultDate: null, // Default to today

    onSelect: function (dateText, inst) {
        const dt = $('this').val();

        formatDate(this); // Ensure the function formats the date

        const newdt = new Date(my_date(dt));
        newdt.setFullYear(newdt.getFullYear() + 18);


    }

});

function formatDate(input) {
    let value = input.value.replace(/[^\d]/g, '');

    let cursorPosition = input.selectionStart;
    let oldLength = input.value.length;

    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2);
    }
    if (value.length >= 5) {
        value = value.substring(0, 5) + '/' + value.substring(5);
    }

    if (value.length > 10) {
        value = value.substring(0, 10);
    }

    input.value = value;

    let newLength = input.value.length;
    if (newLength > oldLength) {
        cursorPosition++;
    }

    input.setSelectionRange(cursorPosition, cursorPosition);
}

function formatDateToString(date) {
    const day = ("0" + date.getDate()).slice(-2);
    const month = ("0" + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return day + "/" + month + "/" + year;
}


function validateDateFormat(input) {
    const value = input.value;
    const datePattern = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;

    if (value && !datePattern.test(value)) {
        Swal.fire({
            icon: "error",
            title: "Invalid date",
            text: "Invalid date format. Please select a valid date.",
        });
        input.focus();
        input.value = ""; // Clear the invalid input
        return;
    }

    if (value && datePattern.test(value)) {
        const parts = value.split('/');
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
        const year = parseInt(parts[2], 10);

        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth(); // 0-indexed month
        const currentDay = currentDate.getDate();

        if (year < 1900 || year > currentYear) {
            Swal.fire({
                icon: "error",
                title: "Invalid year",
                text: `Please enter a year between 1900 and ${currentYear}.`,
            });
            input.focus();
            input.value = ""; // Clear the invalid input
            return;
        }

        if (year === currentYear && month > currentMonth) {
            Swal.fire({
                icon: "error",
                title: "Invalid month",
                text: "Month cannot be in the future.",
            });
            input.focus();
            input.value = ""; // Clear the invalid input
            return;
        }

        if (year === currentYear && month === currentMonth && day > currentDay) {
            Swal.fire({
                icon: "error",
                title: "Invalid day",
                text: "Day cannot be in the future.",
            });
            input.focus();
            input.value = ""; // Clear the invalid input
            return;
        }

        const inputDate = new Date(year, month, day);
        if (inputDate.getDate() !== day) {
            Swal.fire({
                icon: "error",
                title: "Invalid date",
                text: "The date you entered does not exist.",
            });
            input.focus();
            input.value = ""; // Clear the invalid input
            return;
        }
    }

    SetRetDate();
}

function my_date(date_string) {
    const date_components = date_string.split("/");
    const day = date_components[0];
    const month = date_components[1];
    const year = date_components[2];
    return new Date(year, month - 1, day);
}
function SetRetDate() {
    const Prefix = $('#armyPrefix').val();
    const ranks = $('#ddlrank').val();
    const rankId = parseInt(ranks);
    const EnrollDate = $('#dateOfCommission').val();
    const regtCorps = $('#regtCorps').val();
    const regtId = parseInt(regtCorps);

    if (!regtCorps) {
        Swal.fire({
            title: 'Warning!',
            html: '<p class="f-18px">Regt/Corps value is empty.Please enter a valid regiment.</p>',
            confirmButtonText: 'OK',
            width: '500px'
        });
        $('#dateOfBirth').val('');
        return;
    }
    if (!rankId) {
        Swal.fire({
            title: 'Warning!',
            html: '<p class="f-18px">Rank value is empty.Please enter a valid rank.</p>',
            confirmButtonText: 'OK',
            width: '500px'
        });
        $('#dateOfBirth').val('');
        return;
    }
    if (Prefix == "0" || Prefix == "") {
        Swal.fire({
            title: 'Warning!',
            html: '<p class="f-18px">Please select Prefix.</p>',
            confirmButtonText: 'OK',
            width: '500px'
        });
        $('#dateOfBirth').val('');
        return;
    }

    const dateOfBirthString = $('#dateOfBirth').val();
    const dateParts = dateOfBirthString.split('/');
    if (dateParts.length === 3) {
        if (!EnrollDate || !dateOfBirthString) {
            console.log('EnrollDate or dateOfBirthString is empty or undefined.')
        } else {
            $.ajax({
                type: "POST",
                url: "/OnlineApplication/GetRetirementDate",
                data: { rankId: rankId, Prefix: Prefix, regtId: regtId },
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (data) {
                    if (data.userTypeId == 1) {
                        const dateParts = $('#dateOfBirth').val().split('/');
                        if (data != 0 && dateParts.length == 3) {
                            const [day, month, year] = dateParts;
                            const dob = new Date(year, month - 1, day);
                            dob.setFullYear(dob.getFullYear() + data.retirementAge);
                            const lastDay = new Date(dob.getFullYear(), dob.getMonth() + 1, 0);


                            const retirementDate = new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate()); // local midnight
                            const today = new Date();
                            today.setHours(0, 0, 0, 0); // normalize to start of today

                            if (retirementDate < today) {
                                Swal.fire({
                                    title: 'Invalid Date',
                                    text: 'Date of retirement is not valid.',
                                    icon: 'warning',
                                    confirmButtonText: 'OK'
                                });
                                $('#dateOfRetirement').val('');
                                $('#dateOfBirth').val('');
                                $('#dateOfCommission').val('');
                                return; // stop here
                            }

                            const yyyy = lastDay.getFullYear();
                            const mm = String(lastDay.getMonth() + 1).padStart(2, '0');
                            const dd = String(lastDay.getDate()).padStart(2, '0');
                            const formattedDate = `${yyyy}-${mm}-${dd}`;
                            $('#dateOfRetirement').val(formattedDate);
                            setOutlineActive("dateOfRetirement");
                            globleRetirementDate.value = formattedDate;
                            calculateResidualService();
                        } else {
                            $('#dateOfRetirement').val('');
                            console.warn("Invalid retirement age or date of birth.");
                        }
                    } else if (data.userTypeId == 2) {
                        const dateParts = $('#dateOfCommission').val().split('/');
                        if (data != 0 && dateParts.length == 3) {
                            const [day, month, year] = dateParts;
                            const dob = new Date(year, month - 1, day);
                            dob.setFullYear(dob.getFullYear() + 10);
                            const lastDay = new Date(dob.getFullYear(), dob.getMonth() + 1, 0);


                            const retirementDate = new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate()); // local midnight
                            const today = new Date();
                            today.setHours(0, 0, 0, 0); // normalize to start of today

                            if (retirementDate < today) {
                                Swal.fire({
                                    title: 'Invalid Date',
                                    text: 'Date of retirement is not valid.',
                                    icon: 'warning',
                                    confirmButtonText: 'OK'
                                });
                                $('#dateOfRetirement').val('');
                                $('#dateOfBirth').val('');
                                $('#dateOfCommission').val('');
                                return; // stop here
                            }

                            const yyyy = lastDay.getFullYear();
                            const mm = String(lastDay.getMonth() + 1).padStart(2, '0');
                            const dd = String(lastDay.getDate()).padStart(2, '0');
                            const formattedDate = `${yyyy}-${mm}-${dd}`;
                            $('#dateOfRetirement').val(formattedDate);
                            setOutlineActive("dateOfRetirement");
                            globleRetirementDate.value = formattedDate;
                            calculateResidualService();
                        } else {
                            $('#dateOfRetirement').val('');
                            console.warn("Invalid retirement age or date of birth.");
                        }
                    } else if (data.userTypeId == 3 || data.userTypeId == 4) {
                        const rankType = $('#ddlrank').val();
                        if (rankType == 0) {
                            alert("Please select Rank Type.");
                        }

                        if (rankType == 31 || rankType == 32 || rankType == 33) {
                            const dateParts = $('#dateOfBirth').val().split('/');
                            if (data != 0 && dateParts.length == 3) {
                                const [day, month, year] = dateParts;
                                const dob = new Date(year, month - 1, day);
                                dob.setFullYear(dob.getFullYear() + data.retirementAge);
                                const lastDay = new Date(dob.getFullYear(), dob.getMonth() + 1, 0);

                                const retirementDate = new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate()); // local midnight
                                const today = new Date();
                                today.setHours(0, 0, 0, 0); // normalize to start of today

                                if (retirementDate < today) {
                                    Swal.fire({
                                        title: 'Invalid Date',
                                        text: 'Date of retirement is not valid.',
                                        icon: 'warning',
                                        confirmButtonText: 'OK'
                                    });
                                    $('#dateOfRetirement').val('');
                                    $('#dateOfBirth').val('');
                                    $('#dateOfCommission').val('');
                                    return; // stop here
                                }
                                const yyyy = lastDay.getFullYear();
                                const mm = String(lastDay.getMonth() + 1).padStart(2, '0');
                                const dd = String(lastDay.getDate()).padStart(2, '0');
                                const formattedDate = `${yyyy}-${mm}-${dd}`;
                                $('#dateOfRetirement').val(formattedDate);
                                setOutlineActive("dateOfRetirement");
                                globleRetirementDate.value = formattedDate;
                                calculateResidualService();
                                ExtensionOfServiceAccess();
                            } else {
                                $('#dateOfRetirement').val('');
                                console.warn("Invalid retirement age or date of birth.");
                            }
                        } else {
                            const dateParts = $('#dateOfCommission').val().split('/');
                            if (data != 0 && dateParts.length == 3) {
                                const [day, month, year] = dateParts;
                                const dob = new Date(year, month - 1, day);
                                dob.setFullYear(dob.getFullYear() + data.retirementAge);
                                const lastDay = new Date(dob.getFullYear(), dob.getMonth() + 1, 0);

                                const retirementDate = new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate()); // local midnight
                                const today = new Date();
                                today.setHours(0, 0, 0, 0); // normalize to start of today

                                const yyyy = lastDay.getFullYear();
                                const mm = String(lastDay.getMonth() + 1).padStart(2, '0');
                                const dd = String(lastDay.getDate()).padStart(2, '0');
                                const formattedDate = `${yyyy}-${mm}-${dd}`;
                                $('#dateOfRetirement').val(formattedDate);
                                setOutlineActive("dateOfRetirement");
                                globleRetirementDate.value = formattedDate;
                                calculateResidualService();
                                ExtensionOfServiceAccess();

                               
                            } else {
                                $('#dateOfRetirement').val('');
                                console.warn("Invalid retirement age or date of birth.");
                            }
                        }
                    }
                },
                error: function () {
                    alert("Data Not loaded!")
                }
            });
        }
    } else {
    }
}

function calculateResidualService() {
    const retirementDateStr = $('#dateOfRetirement').val(); // Expected format: 'YYYY-MM-DD'
    const purposetype = $('#Purpose').val();

    if (!retirementDateStr) {
        return;
    }

    const retirementDate = new Date(retirementDateStr);
    const currentDate = new Date();

    retirementDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    if (retirementDate < currentDate) {
        return;
    }

    let years = retirementDate.getFullYear() - currentDate.getFullYear();
    let months = retirementDate.getMonth() - currentDate.getMonth();
    let days = retirementDate.getDate() - currentDate.getDate();

    if (days < 0) {
        months -= 1;
        const prevMonth = new Date(retirementDate.getFullYear(), retirementDate.getMonth(), 0);
        days += prevMonth.getDate(); // Add days of the previous month
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }
    const totalmonths = years * 12 + months;
    $('#totalResidualMonth').val(totalmonths);
    $('#residualService').val(years);



    setOutlineActive("residualService");
}

function enableDisablePromotionDate() {
    $('#ddlrank').on('change', function () {
        togglePromotionDate($(this).val());
    });

    togglePromotionDate($('#ddlrank').val());
}

function togglePromotionDate(rankValue) {
    if (rankValue === '31' || rankValue === '1') {
        $('#dateOfPromotion').prop('disabled', false).addClass('bg-white text-dark');
    } else {
        $('#dateOfPromotion').prop('disabled', true).removeClass('bg-white text-dark');
    }
}
function updateRetDateOnPromotionDateSelection() {
    const promotionDate = $('#dateOfPromotion').val();
    if (!promotionDate) {
        alert("Please select the Date of Promotion.");
        return;
    }

    const dateParts = promotionDate.split('/');
    if (dateParts.length === 3) {
        const day = dateParts[0];
        const month = Number(dateParts[1]) - 1; // zero-based month
        const year = dateParts[2];

        const dob = new Date(year, month, day);
        dob.setFullYear(dob.getFullYear() + 4);

        const yyyy = dob.getFullYear();
        const mm = String(dob.getMonth() + 1).padStart(2, '0');
        const dd = String(dob.getDate()).padStart(2, '0');
        const formattedDate = `${yyyy}-${mm}-${dd}`;

        $('#dateOfRetirement').val(formattedDate);
        calculateResidualService();
    } else {
    }
}

function extensionOfService() {
    const prefix = $('#armyPrefix').val();
    const extension = $('#ExtnOfService').val();

    if (!prefix) {
        alert("Please select Prefix.");
        return;
    }

    if (prefix == 13 || prefix == 14) {
        if (extension === "Yes") {
            const currentRetDate = $('#dateOfRetirement').val();
            const currentResidualService = parseInt($('#residualService').val());

            const dateParts = currentRetDate.split('-');
            if (dateParts.length === 3) {
                const year = parseInt(dateParts[0]);
                const month = parseInt(dateParts[1]) - 1;
                const day = parseInt(dateParts[2]);

                const dateOfRetirement = new Date(year, month, day);
                dateOfRetirement.setFullYear(dateOfRetirement.getFullYear() + 2);

                const yyyy = dateOfRetirement.getFullYear();
                const mm = String(dateOfRetirement.getMonth() + 1).padStart(2, '0');
                const dd = String(dateOfRetirement.getDate()).padStart(2, '0');
                const formattedDate = `${yyyy}-${mm}-${dd}`;

                $('#dateOfRetirement').val(formattedDate);
                calculateResidualService();
            } else {
                $('#dateOfRetirement').val('');
                console.warn("Invalid retirement age or date of birth.");
            }
        } else {
            $('#dateOfRetirement').val(globleRetirementDate.value);
            calculateResidualService();
        }
    }
}

function ExtensionOfServiceAccess() {
    const retirementDateStr = $('#dateOfRetirement').val(); // Expected format: 'YYYY-MM-DD'


    const retirementDate = new Date(retirementDateStr);
    const currentDate = new Date();

    retirementDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    let years = retirementDate.getFullYear() - currentDate.getFullYear();
    let months = retirementDate.getMonth() - currentDate.getMonth();
    let days = retirementDate.getDate() - currentDate.getDate();

    if (days < 0) {
        months -= 1;
        const prevMonth = new Date(retirementDate.getFullYear(), retirementDate.getMonth(), 0);
        days += prevMonth.getDate(); // Add days of the previous month
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }

    if (years <= -2) {
        Swal.fire({
            title: 'Invalid Date',
            text: 'Date of retirement is not valid.',
            icon: 'warning',
            confirmButtonText: 'OK'
        });
    }
    else {

        $('#residualService').val(years);

        setOutlineActive("residualService");
    }

    const prefix = $('#armyPrefix').val();
    const yearOfService = parseFloat($('#residualService').val());
    const extensionDropdown = $('#ExtnOfService');
    if ((prefix == 13 || prefix == 14) && yearOfService < 2 && yearOfService >= -2) {
        extensionDropdown.prop('disabled', false);
    } else {
        extensionDropdown.prop('disabled', true);
        extensionDropdown.val('');
    }
}
function fetchPCDA_PAO() {
    const regt = $('#regtCorps').val();
    if (!regt) {
        return;
    }
    const param = { "regt": regt };

    $.ajax({
        url: '/OnlineApplication/GetPCDA_PAO',
        type: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        data: param,
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (data) {
            if (data != null) {
                $('#pcda_pao').val(data.pcdaPao);
                setOutlineActive("pcda_pao");
            }
        },
        error: function (xhr, status, error) {
            alert("Data Not loaded!");
        }
    });

}
function setOutlineActive(id) {
    $("#" + id).closest(".form-outline").addClass("active");
    if (typeof mdb !== 'undefined') {
        $("#" + id).closest(".form-outline").each(function () {
            new mdb.Input(this).init();
        });
    }
}
function EnableDisablePCDA() {
    $("#armyPrefix").on("change", function () {
        const Prefix = $('#armyPrefix').val();

        if (Prefix == "13" || Prefix == "14") {
            $('#pcda_AcctNo').val("00/000/000000A");
            $('#pcda_AcctNo').prop('readonly', true);
        } else {
            $('#pcda_AcctNo').prop('readonly', false);
        }
    });
}
function EnableDisableCivilPostalAdd() {
    $("#armyPostOffice").on("change", function () {
        const apo = $('#armyPostOffice').val();

        if (apo == "3") {
            $('#civilPostalAddress')
                .prop('readonly', false)
                .removeClass('readonly-blocked');
        } else {
            $('#civilPostalAddress')
                .prop('readonly', true)
                .addClass('readonly-blocked');
        }
    });
}
let formSubmitting = false;
let formCancelled = false;
function filterAmountText(loanType) {
    if (loanType == 2) {
        const VehicleCost = $('#vehicleCost');
        const cleanedValue = VehicleCost.val().replace(/,/g, '');
        VehicleCost.val(cleanedValue);
    }
}

//function handleSubmitClick() {
//    document.getElementById("btn-save").addEventListener("click", function (event) {
//        event.preventDefault(); // Prevent form submission
//        const form = document.getElementById("myMaturityForm");
//        const inputs = form.querySelectorAll("input, select");
//        form.querySelectorAll(".error").forEach(span => span.textContent = "");

//        let errorlist = []; // Use an array to store individual error messages
//        let hasError = false;

//        const params = new URLSearchParams(window.location.search);

//        const loanTypeFromUrl = params.get("loanType");

//        const loanTypeFromInput = document.getElementById('loanType')?.value || null;

//        const loanType = loanTypeFromUrl ? loanTypeFromUrl : loanTypeFromInput;
//        filterAmountText(loanType);


//        const residualServiceInput = $("#residualService");
//        if (residualServiceInput.length) {
//            const residualServiceValue = residualServiceInput.val();
//            if (residualServiceValue && !isNaN(parseFloat(residualServiceValue.trim())) && parseFloat(residualServiceValue.trim()) < 0) {
//                const errorSpan = residualServiceInput.parent().find(".error");
//                if (errorSpan.length) {
//                    errorSpan.text("Invalid residual service.");
//                }
//                errorlist.push("Residual Service");
//                hasError = true;
//            }
//            const purpoesValue = $('#Purpose').val();
//            if (purpoesValue == 3 && residualServiceValue > 1) {
//                const errorSpan = residualServiceInput.parent().find(".error");
//                if (errorSpan.length) {
//                    errorSpan.text("Cannot submit: Residual service must be 2 years or less for Repair & Renovation.");
//                }
//                errorlist.push("Invalid Residual Service and Purpose combination");
//                hasError = true;
//            }
//        }


//        inputs.forEach(input => {

//            if (loanType === "1" && (document.getElementById("pcaAccordianWrapper")?.contains(input) || document.getElementById("caAccordianWrapper")?.contains(input))) {
//                return;
//            }
//            else if (loanType === "2" && (document.getElementById("pcaAccordianWrapper")?.contains(input) || document.getElementById("hbaAccordianWrapper")?.contains(input))) {
//                return;
//            }
//            else if (loanType === "3" && (document.getElementById("caAccordianWrapper")?.contains(input) || document.getElementById("hbaAccordianWrapper")?.contains(input))) {
//                return;
//            }

//            if (!input.checkValidity()) {
//                const errorSpan = input.parentElement.querySelector(".error");
//                if (errorSpan) {
//                    errorSpan.textContent = input.validationMessage;
//                }
//                let errorText = input.name;
//                const prefixes = ["ClaimCommonData.", "Marriageward.", "EducationDetails.", "PropertyRenovation.", "SplWaiver.", "AddressDetails.", "AccountDetails."];
//                prefixes.forEach(prefix => {
//                    if (errorText.includes(prefix)) {
//                        errorText = errorText.replace(prefix, "");
//                    }
//                });
//                errorlist.push(errorText);
//                hasError = true;
//                if (input.value.trim() !== "") {
//                    input.removeAttribute("required");
//                }

//            }
//        });



//        const errors = hasError ? "Error in: " + errorlist.join(", ") : "";
//        $("#msgerror").html('<div class="alert alert-danger" role="alert">⚠️' + errors + ' </div>')

//        if (hasError) {
//            return false;
//        }
//        else {
//            $("#msgerror").html(''); // Clear error message

//            const formData = $("#myMaturityForm").serializeArray();
//            const dataObj = {};

//            // 1. Build a properly nested JSON object from ASP.NET MVC form names
//            // This turns "AddressDetails.City" into { AddressDetails: { City: "..." } }
//            formData.forEach(item => {
//                const parts = item.name.split('.');
//                let current = dataObj;
//                for (let i = 0; i < parts.length - 1; i++) {
//                    if (!current[parts[i]]) {
//                        current[parts[i]] = {};
//                    }
//                    current = current[parts[i]];
//                }
//                current[parts[parts.length - 1]] = item.value;
//            });

//            // 2. Encrypt using your helper function
//            const plainTextJson = JSON.stringify(dataObj);
//            const encrypted = encryptData(plainTextJson);

//            if (!encrypted) {
//                $("#msgerror").html('<div class="alert alert-danger" role="alert">⚠️ Encryption failed. Missing secret key.</div>');
//                return false;
//            }

//            // 3. Create a hidden input to hold the encrypted string
//            $('<input>').attr({
//                type: 'hidden',
//                name: 'EncryptedData',
//                value: encrypted
//            }).appendTo('#myMaturityForm');

//            // 4. IMPORTANT: Disable original inputs so they DON'T show up in the Network Tab
//            $("#myMaturityForm").find("input, select, textarea")
//                .not("[name='EncryptedData']")
//                .not("[name='__RequestVerificationToken']")
//                .not("[type='file']")
//                .prop("disabled", true);

//            // 5. Submit the form naturally
//            $("#myMaturityForm").off("submit").submit();

//        }


//    });

//}

// 1. The main submit function for Claim Application

let hasError = false;
let firstErrorElement = null;
function handleSubmitClick() {
    $("#btn-save").on("click", function (event) {
        event.preventDefault();
        const form = $("#myMaturityForm");
        const inputs = form.find('input[required], select[required]');

        hasError = false;
        firstErrorElement = null;

        // Mark all fields as touched on submit attempt
        form.find("input, select").attr("data-touched", "true");

        const params = new URLSearchParams(window.location.search);
        const loanTypeFromUrl = params.get("loanType");
        const loanTypeFromInput = $('#loanType').val() || null;
        const loanType = loanTypeFromUrl ? loanTypeFromUrl : loanTypeFromInput;

        if (typeof filterAmountText === "function") {
            filterAmountText(loanType);
        }

        // 1. Check Custom Service Validations (Residual Service & Purpose)
        const residualServiceInput = $("#residualService");
        if (residualServiceInput.length) {
            clearInlineError(residualServiceInput);
            const residualServiceValue = parseFloat(residualServiceInput.val()?.trim());
            const purposeValue = $('#Purpose').val();

            if (!isNaN(residualServiceValue)) {
                if (residualServiceValue < 0) {
                    setInlineError(residualServiceInput, "Invalid residual service.");
                } else if (purposeValue == 3 && residualServiceValue > 1) {
                    setInlineError(residualServiceInput, "Cannot submit: Residual service must be 2 years or less for Repair & Renovation.");
                }
            }
        }

        // 2. Loop through all standard required inputs
        inputs.each(function () {
            const input = $(this);
            const inputElement = this;

            // Skip inputs in irrelevant accordions based on loanType
            if (loanType === "1" && ($("#pcaAccordianWrapper").has(inputElement).length || $("#caAccordianWrapper").has(inputElement).length)) {
                return;
            } else if (loanType === "2" && ($("#pcaAccordianWrapper").has(inputElement).length || $("#hbaAccordianWrapper").has(inputElement).length)) {
                return;
            } else if (loanType === "3" && ($("#caAccordianWrapper").has(inputElement).length || $("#hbaAccordianWrapper").has(inputElement).length)) {
                return;
            }

            clearInlineError(input);

            if (!inputElement.checkValidity()) {
                let errMsg = inputElement.validationMessage || "This field is required.";
                setInlineError(inputElement, errMsg);

                if (input.val() && input.val().trim() !== "") {
                    input.removeAttr("required");
                }
            }
        });

        // 3. Handle Form Submission or Error Routing
        if (hasError) {
            $("#msgerror").html('<div class="alert alert-danger" role="alert">⚠️ Please fix the highlighted errors above.</div>');

            if (firstErrorElement) {
                setTimeout(() => {
                    firstErrorElement[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstErrorElement.focus();
                }, 300);
            }
            return false;
        }
        else {
            $("#msgerror").html('');

            const formData = $("#myMaturityForm").serializeArray();
            const dataObj = {};

            formData.forEach(item => {
                const parts = item.name.split('.');
                let current = dataObj;
                for (let i = 0; i < parts.length - 1; i++) {
                    if (!current[parts[i]]) {
                        current[parts[i]] = {};
                    }
                    current = current[parts[i]];
                }
                current[parts[parts.length - 1]] = item.value;
            });

            const plainTextJson = JSON.stringify(dataObj);
            const encrypted = typeof encryptData === "function" ? encryptData(plainTextJson) : null;

            if (!encrypted) {
                $("#msgerror").html('<div class="alert alert-danger" role="alert">⚠️ Encryption failed. Missing secret key.</div>');
                return false;
            }

            $('<input>').attr({
                type: 'hidden',
                name: 'EncryptedData',
                value: encrypted
            }).appendTo('#myMaturityForm');

            // Disable inputs so they aren't sent in plaintext (ignoring file inputs per your logic)
            $("#myMaturityForm").find("input, select, textarea")
                .not("[name='EncryptedData']")
                .not("[name='__RequestVerificationToken']")
                .not("[type='file']")
                .prop("disabled", true);

            $("#myMaturityForm").off("submit").submit();
        }
    });
}

// 2. Real-Time Validation Function for Claim Application
function setupRealTimeValidation() {
    const CUSTOM_FIELDS = ["residualService"];

    // Added 'change' for type="file" inputs to clear immediately when a file is selected
    $("#myMaturityForm").on("input blur change", "input, select", function (e) {

        // Prevent Ghost Errors on load
        if (!e.originalEvent && (e.type === "change" || e.type === "blur")) {
            return;
        }

        const inputElement = this;
        const input = $(this);
        const eventType = e.type;

        if (eventType === "blur") {
            input.attr("data-touched", "true");
        }

        if (eventType === "change" && (input.is("select") || input.attr("type") === "file")) {
            input.attr("data-touched", "true");
        }

        if (!input.attr("data-touched")) return;

        const fieldId = input.attr("id");

        // Custom field validations
        if (CUSTOM_FIELDS.includes(fieldId)) {
            clearInlineError(input);

            const residualServiceValue = parseFloat(input.val()?.trim());
            const purposeValue = $('#Purpose').val();

            if (!isNaN(residualServiceValue)) {
                if (fieldId === "residualService") {
                    if (residualServiceValue < 0) {
                        setInlineError(input, "Invalid residual service.");
                    } else if (purposeValue == 3 && residualServiceValue > 1) {
                        setInlineError(input, "Cannot submit: Residual service must be 2 years or less for Repair & Renovation.");
                    }
                }
            }
            return;
        }

        // Standard HTML5 validation
        clearInlineError(input);

        // Don't nag while typing text
        if (eventType === "input" && (!input.val() || input.val().trim() === "")) return;

        if (!inputElement.checkValidity()) {
            const errMsg = inputElement.validationMessage || "This field is required.";
            setInlineError(inputElement, errMsg);
        }

        if ($("#myMaturityForm .is-invalid").length === 0) {
            $("#msgerror").html('');
        }
    });
}

// 3. Helper Functions (CSP Compliant & No Overlap)
const setInlineError = (inputElement, errorMessage) => {
    const input = $(inputElement);
    hasError = true;
    if (!firstErrorElement) firstErrorElement = input;

    input.addClass("is-invalid").removeClass("is-valid");

    let inputGroup = input.closest('.input-group');
    if (inputGroup.length === 0) inputGroup = input.closest('.form-outline');

    let errorFeedback = inputGroup.siblings('.dynamic-error');

    if (errorFeedback.length === 0) {
        inputGroup.after(`<div class="dynamic-error w-100 text-danger small mt-1 mb-1 d-block clearfix"></div>`);
        errorFeedback = inputGroup.siblings('.dynamic-error');
    }

    inputGroup.siblings(`span[data-valmsg-for="${input.attr('name')}"]`)
        .removeClass("d-block d-inline d-inline-block")
        .addClass("d-none");

    // Hide any hardcoded invalid-feedbacks
    inputGroup.find('.invalid-feedback').removeClass("d-block").addClass("d-none");

    errorFeedback.text(errorMessage).removeClass("d-none").addClass("d-block");

    let parentAccordion = input.closest('.accordion-collapse');
    if (parentAccordion.length && !parentAccordion.hasClass('show')) {
        let bsCollapse = new bootstrap.Collapse(parentAccordion[0], { toggle: false });
        bsCollapse.show();
    }
};

const clearInlineError = (inputElement) => {
    const input = $(inputElement);
    input.removeClass("is-invalid");

    let inputGroup = input.closest('.input-group');
    if (inputGroup.length === 0) inputGroup = input.closest('.form-outline');

    inputGroup.siblings('.dynamic-error')
        .removeClass("d-block")
        .addClass("d-none")
        .text("");

    inputGroup.siblings(`span[data-valmsg-for="${input.attr('name')}"]`)
        .removeClass("d-block d-inline d-inline-block")
        .addClass("d-none");
};


function checkCORegistration() {
    const armyNumber = $("#armyPrefix option:selected").text().trim();
    const prefix = $("#armyNumber").val().trim();
    const suffix = $("#txtSuffix").val().trim();

    const ArmyNo = `${armyNumber}${prefix}${suffix}`.toUpperCase();


    if (prefix === "0" || armyNumber === "" || suffix === "") {
        console.warn("Incomplete Army No");
        return;
    }

    try {
        $.ajax({
            url: '/OnlineApplication/CheckForCoRegister',
            type: 'POST',
            data: { ArmyNo: ArmyNo },
            headers: {
                "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
            },
            success: function (result) {
                if (result === true) {
                    $('#unitSearchDialog').removeClass('d-none'); // Show the dialog if CO is registered
                } else if (result === false) {
                    formSubmitting = true;
                    $('#myMaturityForm').submit();
                }
            },
            error: function () {
                alert("Failed to check CO registration");
            }
        });
    } catch (err) {
        alert("AJAX error", err);
    }
}

$('#unitSearchInput').on('input', function () {
    const inputValue = $(this).val().trim();
    $('#unitSearchConfirmBtn').prop('disabled', inputValue === '');
});

$("#unitSearchConfirmBtn").click(function (e) {
    e.preventDefault();
    e.stopPropagation();
    const value = $("#unitSearchInput").val()?.trim();

    if (value && value !== "0") {
        Swal.fire({
            title: "Are you sure?",
            text: "Do You want to Submit!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, Submit it!"
        }).then((result) => {
            if (result.isConfirmed) {
                checkUnitSameOrNot(value);
            }
        });
    } else {
        alert("Please select unit");
    }
});


$("#unitSearchCancelBtn").click(function (e) {

    e.preventDefault();
    e.stopPropagation();

    $('#unitSearchDialog').hide();

    formSubmitting = false;
    formCancelled = true;

    const $message = $('#unitSearchMessage');
    if ($message.length) {
        $message.text('');
    }

    $(unitSearchInput).val('');


    $('#unitSearchConfirmBtn').prop('disabled', true);
});


function checkUnitSameOrNot(ArmyNo) {
    const armyNumber = $("#armyPrefix option:selected").text().trim();
    const prefix = $("#armyNumber").val().trim();
    const suffix = $("#txtSuffix").val().trim();

    const Value = (armyNumber + prefix + suffix).toUpperCase();

    if (ArmyNo.toUpperCase() === Value) {
        $('#unitSearchMessage').text(
            "Army Number Already Registered.\nYou are already registered as CO for this unit. Please select another Army Number."
        );
    } else {
        try {
            $.ajax({
                url: '/OnlineApplication/CheckForCoRegister',
                type: 'POST',
                data: { ArmyNo: ArmyNo },
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (result) {
                    if (result === true) {
                        $('#COArmyNo').val(ArmyNo);
                        formSubmitting = true;
                        $('#myMaturityForm').submit();
                    } else if (result === false) {
                        $('#unitSearchMessage').text('');
                        formSubmitting = false;

                        Swal.fire({
                            icon: 'info',
                            title: '<span class="f-20px">Registration Pending/Not Activated</span>',
                            html: '<span class="f-18px">Please approach your Unit IO to register/contact to AGIF.</span>',
                            confirmButtonText: 'OK',
                            cancelButtonText: 'Cancel',
                            showCancelButton: true,
                            reverseButtons: true,
                        }).then((result) => {
                            if (result.isConfirmed) {
                                $('#unitSearchDialog').hide();
                            } else if (result.isDismissed) {
                                $('#unitSearchDialog').show();
                            }
                        });
                    }
                },
                error: function () {
                    alert("Failed to check CO registration");
                }
            });
        } catch (err) {
            alert("AJAX error", err);
        }
    }
}

function formatIndianNumber(input) {
    let num = input.value.replace(/[^0-9]/g, '');
    if (num === "") {
        input.value = "";
        return;
    }
    let parsedInteger = parseInt(num, 10);
    if (isNaN(parsedInteger)) {
        input.value = "";
        return;
    }

    let integerPart = parsedInteger.toString();
    let lastThree = integerPart.slice(-3);
    let otherNumbers = integerPart.slice(0, -3);

    // Insert commas every 2 digits from the right — no regex, no backtracking
    if (otherNumbers !== '') {
        let result = '';
        let count = 0;
        for (let i = otherNumbers.length - 1; i >= 0; i--) {
            if (count > 0 && count % 2 === 0) {
                result = ',' + result;
            }
            result = otherNumbers[i] + result;
            count++;
        }
        otherNumbers = result;
    }

    input.value = (otherNumbers ? otherNumbers + "," : "") + lastThree;
}


$("#ParenttxtUnit").autocomplete({
    source: function (request, response) {
        $("input[name='ParentUnit']").val(0);

        if (request.term && request.term.length > 2) {
            const param = { UnitName: request.term };
            $("#ParentUnitId").val(0);
            $.ajax({
                url: '/Account/GetALLByUnitName',
                contentType: 'application/x-www-form-urlencoded',
                data: param,
                type: 'POST',
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (data) {
                    if (Array.isArray(data) && data.length !== 0) {
                        response($.map(data, function (item) {
                            return {
                                label: item.pcda_Pao + ' ' + item.name,
                                value: item.id
                            };
                        }));
                    } else {
                        $("#ParentUnitId").val(0);
                        $("#ParenttxtUnit").val("");
                        showErrorMessage("Unit Not found.");
                    }
                },
                error: function (xhr) {
                    Swal.fire({
                        icon: "error",
                        title: "Search Failed",
                        text: "Unable to retrieve unit details. Please try again."
                    });

                    $("#ParentUnitId").val(0);
                }
            });
        }
    },
    select: function (e, i) {
        e.preventDefault();
        $("#ParenttxtUnit").val(i.item.label);
        $("#ParentUnitId").val(i.item.value);
        $("input[name='ClaimCommonData.ParentUnit']").val(i.item.value);
    },
    appendTo: '#suggesstion-box'
});


$("#PresenttxtUnit").autocomplete({
    source: function (request, response) {
        $("input[name='PresentUnit']").val(0);

        if (request.term.length > 2) {
            const param = { "UnitName": request.term };
            $("#PresentUnitId").val(0);
            $.ajax({
                url: '/Account/GetALLByUnitName',
                contentType: 'application/x-www-form-urlencoded',
                data: param,
                type: 'POST',
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (data) {
                    if (data.length != 0) {
                        response($.map(data, function (item) {

                            return { label: item.pcda_Pao + ' ' + item.name, value: item.id };

                        }))
                    }
                    else {
                        $("#PresentUnitId").val(0);
                        $("#PresenttxtUnit").val("");

                        showErrorMessage("Unit Not found.")
                    }

                },
                error: function () {
                    showErrorMessage("Unable to retrieve unit details. Please try again.");
                }
            });
        }
    },
    select: function (e, i) {
        e.preventDefault();
        $("#PresenttxtUnit").val(i.item.label);
        $("#PresentUnitId").val(i.item.value);
        $("input[name='ClaimCommonData.PresentUnit']").val(i.item.value);
        CheckIsCoRegister(i.item.value, i.item.label)

    },
    appendTo: '#suggesstion-box'
});
function CheckIsCoRegister(UnitId, UnitName) {
    const param = { UnitId: UnitId };
    $("#PresentUnitId").val(0);

    $.ajax({
        url: '/Account/CheckIsCoRegister',
        contentType: 'application/x-www-form-urlencoded',
        data: param,
        type: 'POST',
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (data) {
            if (Number(data) === 1) {
                $("#PresenttxtUnit").val(UnitName);
                $("#PresentUnitId").val(UnitId);
            } else {
                $("#PresenttxtUnit").val("");
                $("#PresentUnitId").val(0);
                Swal.fire({
                    icon: "error",
                    title: "Unit Cdr Not Registered on AGIF Web Appl",
                    text: "Please approach UNIT CDR to first Register on AGIF Web Appl.",
                });
            }
        },
        error: function (xhr, status, error) {
            alert("CheckIsCoRegister AJAX error:", status, error);
        }
    });
}


$("#OtherReasonPdf").on("click", function () {
    Swal.fire({
        title: 'Important Information',
        html: '<p>Application Dully Recommended by Commanding Officer/IO</p><p>Otherwise DO Letter Of Commanding Officer</p>', // Two paragraphs
        icon: 'info',
        confirmButtonText: 'Okay',
          customClass: {
            popup: 'swal-popup-custom'  // Custom class for the popup
        }
    });
});

$('#OtherReasons').on('input', function () {
    const maxWords = 50;
    const currentValue = $(this).val();

    let words = currentValue.trim().split(/\s+/);

    if (words.length > maxWords) {
        words = words.slice(0, maxWords); // Take only the first 50 words
        $(this).val(words.join(' ')); // Join them back into a string and update the input
    }
});


function maturityInfo() {
    Swal.fire({
        title: '<u>MAWD APPLICATION INSTRUCTIONS</u>',
        html: `
            <div class="mawd-container">
                <!-- Instructions for Member Section -->
                <div class="member-header">
                    <h3 class="header-title">
                        📋 Instructions for Member
                    </h3>
                </div>

                <!-- Guidelines Section -->
                <div class="guidelines-section">
                    <div class="guideline-header">
                        <h4 class="guideline-title">
                            📚 1. Guidelines for applying MAWD application:
                        </h4>
                    </div>

                    <div class="guideline-content">
                        <div class="guideline-item">
                            <strong class="item-label">(a)</strong>
                            <span class="item-text">
                                Applicant should apply only after completion of 15 years of service.
                            </span>
                        </div>

                        <div class="guideline-item">
                            <strong class="item-label">(b)</strong>
                            <span class="item-text">
                                MAWD can be withdrawn only in following circumstances:
                            </span>

                            <div class="sub-items">
                                <div class="sub-item education">
                                    <strong class="sub-label">(i)</strong>
                                    <span class="sub-text">
                                        Education of child (for children studying 12<sup>th</sup> class and above).
                                    </span>
                                </div>
                                <div class="sub-item marriage">
                                    <strong class="sub-label">(ii)</strong>
                                    <span class="sub-text">
                                        Marriage of child.
                                    </span>
                                </div>
                                <div class="sub-item repair">
                                    <strong class="sub-label">(iii)</strong>
                                    <span class="sub-text">
                                        Repair-renovation of existing house (applicable during last 2 years of service only).
                                    </span>
                                </div>
                                <div class="sub-item special">
                                    <strong class="sub-label">(iv)</strong>
                                    <span class="sub-text">
                                        All other cases requesting withdrawal to be treated for grant of "Special Reason".
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Important Rules Section -->
                <div class="rules-section">
                    <div class="rule-warning">
                        <div class="rule-content">
                            <span class="rule-icon">⚠️</span>
                            <strong class="rule-text">
                                2. Maximum two times withdrawal can be done during entire service including withdrawal in last two years of service.
                            </strong>
                        </div>
                    </div>

                    <div class="rule-time">
                        <div class="rule-content">
                            <span class="rule-icon">⏱️</span>
                            <strong class="rule-text">
                                3. Minimum gap between two withdrawals should be at least six months.
                            </strong>
                        </div>
                    </div>
                </div>

                <!-- Separator -->
                <div class="separator">
                    <div class="separator-text">
                        ◆ ◆ ◆
                    </div>
                </div>

                <!-- Instructions for Approving Authority Section -->
                <div class="authority-header">
                    <h3 class="header-title">
                        👨‍💼 Instructions for Approving Authority
                    </h3>
                </div>

                <!-- Approval Guidelines -->
                <div class="approval-guidelines">
                    <div class="approval-item verification">
                        <div class="approval-number">1</div>
                        <div class="approval-text">
                            <strong>Particulars of applicant, purpose of withdrawal & bank details must be verified as correct.</strong>
                        </div>
                    </div>

                    <div class="approval-item documents">
                        <div class="approval-number">2</div>
                        <div class="approval-text">
                            <strong>Supporting documents should be verified.</strong>
                        </div>
                    </div>
                </div>
            </div>
        `,
        confirmButtonText: 'OK',
        confirmButtonColor: '#667eea',
        width: '750px',
        showClass: {
            popup: 'animate__animated animate__fadeInDown'
        },
        hideClass: {
            popup: 'animate__animated animate__fadeOutUp'
        }
    });
}

$("#ParenttxtUnit").on('input', function () {
    if ($(this).val() === '') {
        $("input[name='ClaimCommonData.ParentUnit']").val('');
        $("#ParentUnitId").val(0);

    }
});
$("#PresenttxtUnit").on('input', function () {
    if ($(this).val() === '') {
        $("input[name='ClaimCommonData.PresentUnit']").val('');
        $("#PresentUnitId").val(0);
    }
});
$('#ifsCode').on('blur', function () {
    const ifsCode = $(this).val();

    if (ifsCode.length < 11) {
     
        showErrorMessage('IFSC code must be exactly 11 characters');
        $(this).val('');
    }
});
$("input, textarea").on("paste", function (e) {
    e.preventDefault();
});

function MarrGenderDisplay() {
    $('#MarriageGenderDisplay').on('focus', function () {
        $('#genderRadioGroup').addClass('show');
        $(this).closest('.form-outline').find('.form-label').addClass('active');
    });

    $('.gender-radio').on('change', function () {
        const selectedGender = $(this).val();
        $('#MarriageGenderDisplay').val(selectedGender);
        $('#genderRadioGroup').removeClass('show');
    });

    $(document).on('click', function (e) {
        if (!$(e.target).closest('.form-outline').length) {
            $('#genderRadioGroup').removeClass('show');
        }
    });
}

function initGenderDropdown(inputId, dropdownId) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);

    if (input != null) {
        if (input.value) {
            const radio = dropdown.querySelector(`input[value="${input.value}"]`); 
            if (radio) radio.checked = true;
            input.closest('.form-outline').querySelector('.form-label').classList.add('active');
        }

        input.addEventListener('click', () => {
            dropdown.style.display = 'block';
        });

        dropdown.querySelectorAll('.gender-radio').forEach(radio => {
            radio.addEventListener('change', () => {
                input.value = radio.value;
                dropdown.style.display = 'none';
                input.closest('.form-outline').querySelector('.form-label').classList.add('active');
            });
        });

        document.addEventListener('click', e => {
            if (!e.target.closest('.form-outline') && !e.target.closest(`#${dropdownId}`)) {
                dropdown.style.display = 'none';
            }
        });
    }
    
}
function setInputValueWithFloatingLabel(inputId, value) {
    const $input = $('#' + inputId);

    if (!$input.length) return; // Exit if element not found

    $input.val(value);

    $input.addClass('active');
    setOutlineActive(inputId);
}

function findDataWithArmyNumber() {

    $('#armyNumber').on('blur', function () {
        // safe reads
        const armyNumber = ($('#armyNumber').val() || '').trim();
        const armyPrefix = ($('#armyPrefix').val() || '').trim();
        const armySuffix = ($('#txtSuffix').val() || '').trim();

        const fullArmyNumber = `${armyPrefix}-${armyNumber}-${armySuffix}`.toUpperCase();
        if (fullArmyNumber) {
            $.ajax({
                url: '/Claim/GetDataByArmyNumber',
                type: 'POST',
                data: { ArmyNo: fullArmyNumber },
                headers: {
                    "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (data) {
                    if (data) {

                        setInputValueWithFloatingLabel('txtApplicantName', data.applicantName);
                        setInputValueWithFloatingLabel('armyNumber', data.number);
                        setInputValueWithFloatingLabel('txtSuffix', data.suffix);
                        setInputValueWithFloatingLabel('oldArmyNo', data.oldNumber);
                        setInputValueWithFloatingLabel('txtOldSuffix', data.oldSuffix);
                        setInputValueWithFloatingLabel('aadharCardNo', data.aadharCardNo);
                        setInputValueWithFloatingLabel('panCardNo', data.panCardNo);
                        setInputValueWithFloatingLabel('mobileNo', data.mobileNo);
                        setInputValueWithFloatingLabel('emailId', data.email);


                        setInputValueWithFloatingLabel('pcda_pao', data.pcda_pao);
                        setInputValueWithFloatingLabel('pcda_AcctNo', data.pcda_AcctNo);
                        setInputValueWithFloatingLabel('ParenttxtUnit', data.parentUnit);
                        setInputValueWithFloatingLabel('ClaimCommonData_ParentUnit', data.parentUnitId);
                        setInputValueWithFloatingLabel('PresenttxtUnit', data.presentUnit);
                        setInputValueWithFloatingLabel('ClaimCommonData_PresentUnit', data.presentUnitId);
                        setInputValueWithFloatingLabel('presentUnitPin', data.presentUnitPin);
                        setInputValueWithFloatingLabel('civilPostalAddress', data.civilPostalAddress);
                        setInputValueWithFloatingLabel('nextFmnHQ', data.nextFmnHQ);

                        setInputValueWithFloatingLabel('Vill_Town', data.vill_Town);
                        setInputValueWithFloatingLabel('postOffice', data.postOffice);
                        setInputValueWithFloatingLabel('Code', data.code);
                        setInputValueWithFloatingLabel('salaryAcctNo', data.salaryAcctNo);
                        setInputValueWithFloatingLabel('confirmSalaryAcctNo', data.confirmSalaryAcctNo);
                        setInputValueWithFloatingLabel('ifsCode', data.ifsCode);
                        setInputValueWithFloatingLabel('nameOfBankBranch', data.nameOfBankBranch);

                       // $('#armyPrefix').val(data.armyPrefix).addClass("d-none").trigger('change');
                        $('#oldArmyPrefix').val(data.oldArmyPrefix).addClass("d-none").trigger('change');
                        $('#ddlrank').val(data.rankId).addClass("d-none").trigger('change');
                        $('#regtCorps').val(data.regtCorpsId).addClass("d-none").trigger('change');
                        $('#armyPostOffice').val(data.armyPostOfficeId).addClass("d-none").trigger('change');
                        $('#emailDomain').val(data.emailDomain).trigger('change');
                        $('#BankId').val(data.bankId).addClass("d-none").trigger('change');
                        $('#stateDropdown').val(data.stateId).addClass("d-none").trigger('change');
                        setTimeout(function () {
                            $('#districtDropdown').val(data.distId).addClass("d-none").trigger('change');
                        }, 1000);

                    }
                },
                error: function (xhr, status, error) {
                    alert("Error fetching data:", error);
                }
            });

        }

    });
}

function findDataWithApplicationId() {

    const applicationid = $('#applicationid').val();

    if (applicationid != 0) {
        $.ajax({
            url: '/Claim/GetDataByApplicationId',
            type: 'POST',
            data: { applicationid: applicationid },
            headers: {
                "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
            },
            success: function (data) {
                if (data) {

                    setInputValueWithFloatingLabel('txtApplicantName', data.onlineApplicationResponse.applicantName);
                    setInputValueWithFloatingLabel('armyNumber', data.onlineApplicationResponse.number);
                    setInputValueWithFloatingLabel('txtSuffix', data.onlineApplicationResponse.suffix);
                    setInputValueWithFloatingLabel('oldArmyNo', data.onlineApplicationResponse.oldNumber);
                    setInputValueWithFloatingLabel('txtOldSuffix', data.onlineApplicationResponse.oldSuffix);
                    setInputValueWithFloatingLabel('aadharCardNo', data.onlineApplicationResponse.aadharCardNo);
                    setInputValueWithFloatingLabel('panCardNo', data.onlineApplicationResponse.panCardNo);
                    setInputValueWithFloatingLabel('mobileNo', data.onlineApplicationResponse.mobileNo);
                    setInputValueWithFloatingLabel('emailId', data.onlineApplicationResponse.email);
                  

                    setInputValueWithFloatingLabel('pcda_pao', data.onlineApplicationResponse.pcda_pao);
                    setInputValueWithFloatingLabel('pcda_AcctNo', data.onlineApplicationResponse.pcda_AcctNo);
                    setInputValueWithFloatingLabel('ParenttxtUnit', data.onlineApplicationResponse.parentUnit);
                    setInputValueWithFloatingLabel('ClaimCommonData_ParentUnit', data.onlineApplicationResponse.parentUnitId);
                    setInputValueWithFloatingLabel('PresenttxtUnit', data.onlineApplicationResponse.presentUnit);
                    setInputValueWithFloatingLabel('ClaimCommonData_PresentUnit', data.onlineApplicationResponse.presentUnitId);
                    setInputValueWithFloatingLabel('presentUnitPin', data.onlineApplicationResponse.presentUnitPin);
                    setInputValueWithFloatingLabel('civilPostalAddress', data.onlineApplicationResponse.civilPostalAddress);
                    setInputValueWithFloatingLabel('nextFmnHQ', data.onlineApplicationResponse.nextFmnHQ);

                    setInputValueWithFloatingLabel('Vill_Town', data.onlineApplicationResponse.vill_Town);
                    setInputValueWithFloatingLabel('postOffice', data.onlineApplicationResponse.postOffice);
                 //   setInputValueWithFloatingLabel('distt', data.onlineApplicationResponse.distt);
                  //  setInputValueWithFloatingLabel('state', data.onlineApplicationResponse.state);
                    setInputValueWithFloatingLabel('Code', data.onlineApplicationResponse.code);

                    setInputValueWithFloatingLabel('salaryAcctNo', data.onlineApplicationResponse.salaryAcctNo);
                    setInputValueWithFloatingLabel('confirmSalaryAcctNo', data.onlineApplicationResponse.confirmSalaryAcctNo);
                    setInputValueWithFloatingLabel('ifsCode', data.onlineApplicationResponse.ifsCode);
                  //  setInputValueWithFloatingLabel('nameOfBank', data.onlineApplicationResponse.nameOfBank);
                    setInputValueWithFloatingLabel('nameOfBankBranch', data.onlineApplicationResponse.nameOfBankBranch);
                    setInputValueWithFloatingLabel('AmountOfWithdrawalRequired', data.onlineApplicationResponse.amountwithdrwalRequired);
                  
                    $('#armyPrefix').val(data.onlineApplicationResponse.armyPrefix).addClass("d-none").trigger('change');
                    $('#oldArmyPrefix').val(data.onlineApplicationResponse.oldArmyPrefix).addClass("d-none").trigger('change');
                    $('#ddlrank').val(data.onlineApplicationResponse.rankId).addClass("d-none").trigger('change');
                    $('#regtCorps').val(data.onlineApplicationResponse.regtCorpsId).addClass("d-none").trigger('change');
                    $('#armyPostOffice').val(data.onlineApplicationResponse.armyPostOfficeId).addClass("d-none").trigger('change');
                    $('#emailDomain').val(data.onlineApplicationResponse.emailDomain).trigger('change');

                    $('#BankId').val(data.onlineApplicationResponse.bankId).addClass("d-none").trigger('change');
                    $('#stateDropdown').val(data.onlineApplicationResponse.stateId).addClass("d-none").trigger('change');
                    setTimeout(function () {
                        $('#districtDropdown').val(data.onlineApplicationResponse.distId).addClass("d-none").trigger('change');
                    }, 1000);
            
                    $('#Noofwithdrawal').val(data.onlineApplicationResponse.noOfwithdrwal).addClass("d-none").trigger('change');

                    if (data.splWaiverResponse != null) {
                        setInputValueWithFloatingLabel('OtherReasons', data.splWaiverResponse.otherReasons);
                    }
                    else if (data.marraigeWardResponse != null) {
                        setInputValueWithFloatingLabel('txtNameOfChild', data.marraigeWardResponse.nameOfChild);
                        setInputValueWithFloatingLabel('MarriagewarddateOfBirth', formatDateToDDMMYYYY(data.marraigeWardResponse.dateOfBirth));
                        setInputValueWithFloatingLabel('MarriageGenderDisplay', data.marraigeWardResponse.gender);
                        setInputValueWithFloatingLabel('MDOPartIINo', data.marraigeWardResponse.doPartIINo);
                        setInputValueWithFloatingLabel('MarriagewardDOPartIIDate', formatDateToDDMMYYYY(data.marraigeWardResponse.doPartIIDate));
                        setInputValueWithFloatingLabel('AgeOfWard', data.marraigeWardResponse.ageOfWard);
                        setInputValueWithFloatingLabel('DateOfMarriage', formatDateToDDMMYYYY(data.marraigeWardResponse.dateofMarriage));
                    }
                    else if (data.educationDetailsResponse != null) {
                        setInputValueWithFloatingLabel('txtChildName', data.educationDetailsResponse.childName);
                        setInputValueWithFloatingLabel('EducationdateOfBirth', formatDateToDDMMYYYY(data.educationDetailsResponse.dateOfBirth));
                        setInputValueWithFloatingLabel('EducationGenderDisplay', data.educationDetailsResponse.gender);
                        setInputValueWithFloatingLabel('DOPartIINo', data.educationDetailsResponse.doPartIINo);
                        setInputValueWithFloatingLabel('DOPartIIDate', formatDateToDDMMYYYY(data.educationDetailsResponse.doPartIIDate));
                        $('#CourseForWithdrawal').val(data.educationDetailsResponse.courseForWithdrawal).addClass("d-none").trigger('change');
                        setInputValueWithFloatingLabel('NameOfcollege', data.educationDetailsResponse.collegeInstitution);
                        setInputValueWithFloatingLabel('TotalExpenditure', data.educationDetailsResponse.totalExpenditure);
                    }

                    else if (data.propertyRenovationResponse != null) {
                        setInputValueWithFloatingLabel('AddressOfProperty', data.propertyRenovationResponse.addressOfProperty);
                        setInputValueWithFloatingLabel('PropertyHolderName', data.propertyRenovationResponse.propertyHolderName);
                        setInputValueWithFloatingLabel('EstimatedCost', data.propertyRenovationResponse.estimatedCost);

                    }


                    const loanMapping = {
                        'hba': {
                            flag: data.onlineApplicationResponse.house_Building_Advance_Loan,
                            date: data.onlineApplicationResponse.house_Building_Date_of_Loan_taken,
                            duration: data.onlineApplicationResponse.house_Building_Duration_of_Loan,
                            amount: data.onlineApplicationResponse.house_Building_Amount_Taken,
                            displayName: 'HBA (House Building Advance)'
                        },
                        'hra': {
                            flag: data.onlineApplicationResponse.house_Repair_Advance_Loan,
                            date: data.onlineApplicationResponse.house_Repair_Advance_Date_of_Loan_taken,
                            duration: data.onlineApplicationResponse.house_Repair_Advance_Duration_of_Loan,
                            amount: data.onlineApplicationResponse.house_Repair_Advance_Amount_Taken,
                            displayName: 'HRA (House Repair Advance)'
                        },
                        'ca': {
                            flag: data.onlineApplicationResponse.conveyance_Advance_Loan,
                            date: data.onlineApplicationResponse.conveyance_Date_of_Loan_taken,
                            duration: data.onlineApplicationResponse.conveyance_Duration_of_Loan,
                            amount: data.onlineApplicationResponse.conveyance_Amount_Taken,
                            displayName: 'CA (Conveyance Advance)'
                        },
                        'pca': {
                            flag: data.onlineApplicationResponse.computer_Advance_Loan,
                            date: data.onlineApplicationResponse.computer_Date_of_Loan_taken,
                            duration: data.onlineApplicationResponse.computer_Duration_of_Loan,
                            amount: data.onlineApplicationResponse.computer_Amount_Taken,
                            displayName: 'PCA (Personal Computer Advance)'
                        }
                    };

                    let hasExistingLoans = false;

                    $.each(loanMapping, function (loanType, loanData) {
                        if (loanData.flag === true && loanData.amount > 0) {
                            addExistingLoanToGrid(loanType, loanData);
                            hasExistingLoans = true;
                        }
                    });

                    if (hasExistingLoans) {
                        $('#loanGridContainer').removeClass('d-none');
                        $('#loanGrid').removeClass('d-none');
                        updateLoanTypeDropdown();
                    }
                   
                    
                }
            },
            error: function (xhr, status, error) {
                alert("Error fetching data:", error);
            }
        });
    }
}

function addExistingLoanToGrid(loanType, loanData) {
    const newRow = `
        <tr data-loan-type="${loanType}">
            <td>${loanData.displayName}</td>
            <td>${loanData.date ? formatDateofloan(loanData.date) : 'N/A'}</td>
            <td>${loanData.duration} months</td>
            <td>₹${formatAmount(loanData.amount)}</td>
            <td><button type="button" class="btn btn-danger btn-sm" onclick="removeLoanRow(this)">Remove</button></td>
        </tr>
    `;

    $('#loanGrid tbody').append(newRow);
}
function formatDateToDDMMYYYY(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);

    if (isNaN(date)) return ''; // invalid date check

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
}

document.addEventListener('DOMContentLoaded', function () {
    initGenderDropdown('EducationGenderDisplay', 'genderRadioGroup');
    initGenderDropdown('MarriageGenderDisplay', 'genderRadioGroup');
});



$('#oldArmyNo').on('blur', function () {
    const oldprefixVal = $('#oldArmyPrefix').val();
    const prefixVal = $('#armyPrefix').val();

    if (prefixVal === "13") {
        if (oldprefixVal === "13") {
            const armyNumber = $('#armyNumber').val().trim();
            const oldArmyNo = $('#oldArmyNo').val().trim();

            if (armyNumber !== "" && oldArmyNo !== "" && armyNumber !== oldArmyNo) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Number mismatch',
                    text: 'Old Army No And Army No should be same.',
                    confirmButtonText: 'OK'
                }).then(() => {
                    $('#oldArmyNo').val('');
                });
            }
        }
    }
});
function preMatureRetirement() {
    $('#PrematureRetirement').on('change', function () {
        const value = $(this).val();
        if (value === "False") {
            $('#dateOfRetirement')
                .val("")
                .prop('readonly', true);
            SetRetDate();
        }
        else {
            $('#dateOfRetirement')
                .val("")
                .prop('readonly', false);
            $('#residualService').val("");
        }
    });

    $('#dateOfRetirement').on('change', function () {
        const isPremature = $('#PrematureRetirement').val();
        const selectedDate = $(this).val();
        if (isPremature === "True" && selectedDate != "") {
            calculateResidualService();
        }
    });
}
function encryptData(plainText) {
    const secretKey = getSecretKey(); // Ensure this matches what C# expects
    if (!secretKey) {
        return "";
    }
    const key = CryptoJS.enc.Base64.parse(secretKey);
    const iv = CryptoJS.lib.WordArray.random(16);

    const encrypted = CryptoJS.AES.encrypt(plainText, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });
    const cipherText = encrypted.ciphertext;
    const hmac = CryptoJS.HmacSHA256(iv.clone().concat(cipherText), key);

    const finalData = iv.clone().concat(cipherText).concat(hmac);

    return CryptoJS.enc.Base64.stringify(finalData);
}


//$(document).on('change', '.file-upload', function () {

//    var file = this.files[0];
//    var maxSize = 150 * 1024;

//    $(this).siblings('.file-error-message').text('');

//    if (file) {

//        $(this).siblings('.selected-file-name').text(file.name);

//        if (file.size > maxSize) {

//            $(this).val('');

//            $(this).siblings('.selected-file-name')
//                .text('No file chosen');

//            $(this).siblings('.file-error-message')
//                .text('File size should not exceed 150 KB.');

//            return false;
//        }
//    }
//});

//$(document).on('change', '.file-upload', function () {

//    var file = this.files[0];
//    var maxSize = 150 * 1024;

//    var wrapper = $(this).closest('.file-upload-wrapper');

//    wrapper.find('.file-error-message').text('');

//    if (file) {

//        wrapper.find('.selected-file-name').text(file.name);

//        if (file.size > maxSize) {

//            $(this).val('');

//            wrapper.find('.selected-file-name')
//                .text('No file chosen');

//            wrapper.find('.file-error-message')
//                .text('File size should not exceed 150 KB.');

//            return;
//        }
//    }
//    else {
//        wrapper.find('.selected-file-name')
//            .text('No file chosen');
//    }
//});

//$(document).on('change', '.file-upload', function () {

//    var file = this.files[0];
//    var maxSize = 150 * 1024;

//    var wrapper = $(this).closest('.file-upload-wrapper');

//    wrapper.find('.file-error-message').text('');

//    if (file) {

//        wrapper.find('.selected-file-name').text(file.name);

//        // Check PDF extension
//        var extension = file.name.split('.').pop().toLowerCase();

//        if (extension !== 'pdf') {

//            $(this).val('');

//            wrapper.find('.selected-file-name')
//                .text('No file chosen');

//            wrapper.find('.file-error-message')
//                .text('Only PDF files are allowed.');

//            return;
//        }

//        // Check file size
//        if (file.size > maxSize) {

//            $(this).val('');

//            wrapper.find('.selected-file-name')
//                .text('No file chosen');

//            wrapper.find('.file-error-message')
//                .text('File size should not exceed 150 KB.');

//            return;
//        }
//    }
//    else {
//        wrapper.find('.selected-file-name')
//            .text('No file chosen');
//    }
//});


$(document).on('change', '.file-upload', function () {

    var file = this.files[0];
    var maxSize = 150 * 1024;

    var wrapper = $(this).closest('.file-upload-wrapper');

    wrapper.find('.file-error-message').text('');

    if (file) {

        wrapper.find('.selected-file-name').text(file.name);

        // Check file extension
        var extension = file.name.split('.').pop().toLowerCase();

        // Check both extension and MIME type
        if (extension !== 'pdf' || file.type !== 'application/pdf') {

            $(this).val('');

            wrapper.find('.selected-file-name')
                .text('No file chosen');

            wrapper.find('.file-error-message')
                .text('Only valid PDF files are allowed.');

            return;
        }

        // Check file size
        if (file.size > maxSize) {

            $(this).val('');

            wrapper.find('.selected-file-name')
                .text('No file chosen');

            wrapper.find('.file-error-message')
                .text('File size should not exceed 150 KB.');

            return;
        }
    }
    else {
        wrapper.find('.selected-file-name')
            .text('No file chosen');
    }
});

//$(document).on('change', '.file-upload', function () {

//    var file = this.files[0];
//    var maxSize = 150 * 1024;

//    var container = $(this).next('label');

//    container.next('.file-error-message').text('');

//    if (file) {

//        container.find('.selected-file-name').text(file.name);

//        if (file.size > maxSize) {

//            $(this).val('');

//            container.find('.selected-file-name')
//                .text('No file chosen');

//            container.next('.file-error-message')
//                .text('File size should not exceed 150 KB.');

//            return false;
//        }
//    }
//});
function accordionAutoOpenClose() {
    $('.accordion').on('keydown', '.last-input', function (e) {
        if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            const currentAccordionItem = $(this).closest('.accordion-item');
            const nextAccordionItem = currentAccordionItem.next('.accordion-item');
            if (nextAccordionItem.length > 0) {
                currentAccordionItem.find('.accordion-collapse').collapse('hide');
                nextAccordionItem.find('.accordion-collapse').collapse('show');
            }
            setTimeout(() => {
                nextAccordionItem.find('input:visible:first').focus();
            }, 300);
        }

    });
}