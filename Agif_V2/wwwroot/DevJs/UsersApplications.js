$(document).ready(function () {
    addBlurEffect();
    let rawValue = $("#Status").val();
    let value = (rawValue === "0" || !rawValue) ? 1 : rawValue;
    const initialUserType = (value >= 100) ? 'Maturity' : 'Loan';
    $("#UserType").val(initialUserType);

    $(".submit-status").removeClass("active-page-highlight");
    $(`.submit-status[data-status='${value}']`).addClass("active-page-highlight");

    if (value == 1 || value == 2 || value == 3) {
        GetApplicationList(value, "/ApplicationRequest/GetUsersApplicationList");
        $('#Maturity').removeClass('active');
        $('#Loan').addClass('active');
    }
    else {
        GetApplicationList(value, "/ApplicationRequest/GetMaturityUsersApplicationList");
        $('#Loan').removeClass('active');
        $('#Maturity').addClass('active');
    }

    $('.folder-tab').on('click', function () {
        $('.folder-tab').removeClass('active');
        $(this).addClass('active');
    });
    $('#acceptButton').on('click', function () {
        const applnId = $("#spnapplicationId").html();
        const icNo = $("#IcNo").val();
        const type = $("#UserType").val() || "Loan";
        const $remarkField = $("#txtRemark");
        let remarkValue = $remarkField.val().trim();
        if (remarkValue === "") {
            $remarkField.val("Accepted");
        }
        Swal.fire({
            title: "Are you sure?",
            text: "Do you want to approve!",
            icon: "warning",
            iconColor: "#f1c40f",
            background: "#fff8e1",
            color: "#333",
            showCancelButton: true,
            confirmButtonColor: "#f39c12",
            cancelButtonColor: "#d33",
            confirmButtonText: "✅ Yes, approve it!",
            cancelButtonText: "❌ Cancel",
            customClass: {
                popup: 'border border-yellow-500 shadow-lg rounded-xl',
                confirmButton: 'swal2-confirm-button-custom',
                cancelButton: 'swal2-cancel-button-custom'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                showLoader();
                GetTokenvalidatepersid2fa(icNo, applnId, type);
            }
        });
    });
    $("#RejectButton").on('click', function () {
        const applnId = $("#spnapplicationId").html();
        const type = $("#UserType").val() || "Loan";
        const $remarkField = $("#txtRemark");
        let remarkValue = $remarkField.val().trim();
        if (remarkValue === "") {
            $remarkField.val("Rejected");
        }
        Swal.fire({
            title: "Are you sure?",
            text: "Do you want to reject!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, reject it!"
        }).then((result) => {
            if (result.isConfirmed) {
                rejectedApplication(applnId, type);
            }
        });
    });
    function updateButtonState() {
        const allChecked = $('input[name="instr"]').length === $('input[name="instr"]:checked').length;
        $('#acceptButton').prop('disabled', !allChecked);
        if (allChecked) {
            $('#txtRemark').focus();
        }
    }
    updateButtonState();
    $('input[name="instr"]').on('change', function () {
        updateButtonState();
    });

    $(document).on('click', '#btnProcess', function () {
        $("#ApplicationAction").modal("show");
        populateRecommendationModal(currentApplicationData);
    });
    $('#applicantsHistory').on('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!currentApplicationData.armyNo) {
            return;
        }
        const historyModal = new bootstrap.Modal($('#ApplicantHistoryModal')[0], {
            backdrop: 'static'
        });
        historyModal.show();
        fetchApplicantData(currentApplicationData.armyNo);
    })

    $("#txtRemark").on("input", function () {
        this.value = this.value.replace(/[^a-zA-Z ]/g, "");
        if (this.value.length > 30) {
            this.value = this.value.substring(0, 30);
        }
    });


});

$(document).on("click", ".btn-merge", function () {
    const id = $(this).data("id");
    const url = $(this).data("url");
    const category = $(this).data("category");
    mergePdf(id, 0, 0, url, category);
});

$(document).on("click", ".btn-view", function () {
    const id = $(this).data("id");
    const url = $(this).data("url");
    const category = $(this).data("category");

    OpenAction(id, url, category);
});

let currentApplicationData = {};
function populateRecommendationModal(applicationData) {
    if (!applicationData || Object.keys(applicationData).length === 0) {
        console.warn('No application data available for binding');
        return;
    }

    $('#ApplicationAction').find('label').each(function () {
        let template = $(this).attr('data-template');
        if (!template) return;

        let updatedText = template
            .replace(/\[Applicant Name\]/g, `<strong class="text-dark">${applicationData.armyNo || 'N/A'} ${applicationData.rank || 'N/A'} ${applicationData.name || 'N/A'}</strong >`)
            .replace(/\[Application type\]/g, `<strong class="text-dark">${applicationData.applicationType || 'N/A'}</strong>`)
            .replace(/\[Unit Name\]/g, `<strong class="text-dark">${applicationData.unitName || 'N/A'}</strong>`)
            .replace(/\[Account Number\]/g, `<strong class="text-dark">${applicationData.accountNumber || 'N/A'}</strong>`)
            .replace(/\[IFSC Code\]/g, `<strong class="text-dark">${applicationData.ifscCode || 'N/A'}</strong>`)
            .replace(/\[Bank\]/g, `<strong class="text-dark">${applicationData.bank || 'N/A'}</strong>`);

        $(this).html(updatedText);
    });

    $('#ApplicationActionLabel').html(`
        <i class="bi bi-file-earmark-check me-2"></i>
        Application Review & Approval - ${applicationData.armyNo || 'N/A'} ${applicationData.rank || 'N/A'} ${applicationData.name || 'N/A'}
    `);
}
function GetApplicationList(status, endpoint) {
    const dynamicColumns = [
        {
            data: null,
            name: "SerialNumber",
            orderable: false,
            render: function (data, type, row, meta) {
                return meta.row + meta.settings._iDisplayStart + 1;
            }
        },
        {
            data: "armyNo",
            name: "ArmyNo",
            render: function (data, type, row) {
                return data || 'N/A';
            }
        },
        {
            data: "name",
            name: "Name",
            render: function (data, type, row) {
                return data || 'N/A';
            }
        },
        {
            data: "applicationType",
            name: "ApplicationType",
            render: function (data, type, row) {
                return data || 'N/A';
            }
        },
        {
            data: "dateOfBirth",
            name: "DateOfBirth",
            render: function (data, type, row) {
                return data || 'N/A';
            }
        },
        {
            data: "appliedDate",
            name: "AppliedDate",
            render: function (data, type, row) {
                return data || 'N/A';
            }
        }
    ];

    let digitalSignColumnIndex = -1;

    if (status == 2 || status == 102) {
        digitalSignColumnIndex = dynamicColumns.length;
        dynamicColumns.push({
            data: "digitalSignDate",
            name: "digitalSignDate",
            orderable: true,
            render: function (data, type, row) {
                return data || 'N/A';
            }
        });
    }

    dynamicColumns.push({
        data: null,
        orderable: false,
        className: 'noExport',
        render: function (data, type, row) {
            const categorytype = $("#UserType").val() || "Loan";
            const mergeUrl = categorytype === "Loan"
                ? "/OnlineApplication/MergePdf"
                : "/Claim/MergePdf";

            const viewUrl = categorytype === "Loan"
                ? "/OnlineApplication/GetPdfFilePath"
                : "/Claim/GetPdfFilePath";

            if (!row.isMergePdf) {
                return `
                <div class='action action-container d-flex'>
                    <button class='btn-merge btn btn-sm btn-outline-danger align-items-center mx-2'
                            data-id='${row.applicationId}'
                            data-url='${mergeUrl}'
                            data-category='${categorytype}'
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Click here to view Pdf">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                </div>`;
            } else {
                return `
                <div class='action action-container d-flex'>
                    <button class='btn-view btn btn-sm btn-outline-danger mx-2'
                            data-id='${row.applicationId}'
                            data-url='${viewUrl}'
                            data-category='${categorytype}'
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Click here to view Pdf">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                </div>`;
            }
        }
    });


    let tableOrder;
    if (status == 2 && digitalSignColumnIndex !== -1) {
        tableOrder = [[digitalSignColumnIndex, 'desc']];
    } else {
        tableOrder = [[0, 'desc']];
    }

    if (status == 1 || status == 101) {
        $("#DigitalSignatureforaction").html(`
        <button type="button" class="btn btn-outline-danger" data-bs-dismiss="modal">
                            <i class="bi bi-x-lg me-2"></i>
                            Close
                        </button>
                        <button type="button" class="btn btn-success" id="btnProcess">
                            <i class="bi bi-gear-fill me-2"></i>
                            Process Application
                        </button>`);
    }

    if ($.fn.DataTable.isDataTable('#tblApplications')) {
        $('#tblApplications').DataTable().clear().destroy();
        $('#tblApplications thead tr').html(`
        <th class="bg-danger text-white">Sr.No.</th>
        <th class="bg-danger text-white">Army No</th>
        <th class="bg-danger text-white">Applicant Name</th>
        <th class="bg-danger text-white">Application Type</th>
        <th class="bg-danger text-white">Date of Birth</th>
        <th class="bg-danger text-white">Applied Date</th>
        <th class="noExport bg-danger text-white">Action</th>
    `);
    }

    // Now safely inject the extra column when needed
    if (status == 2 || status == 102) {
        $('#tblApplications thead tr th').eq(6).before(
            '<th class="bg-danger text-white">Digital Sign On</th>'
        );
    }

    $('#tblApplications').DataTable({
        width: "100%",
        processing: true,
        serverSide: true,
        filter: true,
        order: tableOrder,
        ajax: {
            url: endpoint,
            type: "POST",
            contentType: "application/x-www-form-urlencoded",
            "headers": {
                "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
            },
            data: function (data) {
                return {
                    draw: data.draw,
                    start: data.start,
                    length: data.length,
                    searchValue: data.search.value,
                    sortColumn: data.order.length > 0 ? data.columns[data.order[0].column].data : '',
                    sortDirection: data.order.length > 0 ? data.order[0].dir : '',
                    status: status
                };
            },
            error: function (xhr, error, code) {
                console.error('Error loading data:', error);
                alert('Error loading data. Please try again.');
            }
        },
        columns: dynamicColumns,
        language: {
            search: "",
            searchPlaceholder: "Search applications...",
            processing: "Loading applications...",
            emptyTable: "No applications found",
            info: "Showing _START_ to _END_ of _TOTAL_ applications",
            infoEmpty: "Showing 0 to 0 of 0 applications",
            infoFiltered: "(filtered from _MAX_ total applications)",
            lengthMenu: "Show _MENU_ applications per page",
            paginate: {
                first: "First",
                last: "Last",
                next: "Next",
                previous: "Previous"
            }
        },
        pageLength: 10,
        lengthMenu: [[10, 25, 50, 100], [10, 25, 50, 100]],
        dom: '<"row"<"col-md-6"l><"col-md-6"f>>rt<"row"<"col-md-6"i><"col-md-6"p>>',
        initComplete: function () {
            $('#tblApplications_filter input')
                .attr('id', 'applicationSearch');
        }
    });
}
function OpenAction(applicationId, endpoint, category) {
    $("#spnapplicationId").html(applicationId);
    const val = $("#UserType").val() || "Loan";

    $("#loadingOverlay").removeClass("d-none");

    fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        body: new URLSearchParams({ applicationId })
    })
        .then(resp => resp.json())
        .then(response => {
            $("#loadingOverlay").addClass("d-none");
            $("#pdfContainer").empty();

            if (!response) {
                alert("No PDF returned");
                return;
            }

            return fetch(response);
        })
        .then(r => {
            if (!r || !r.ok) throw new Error("PDF not found");
            return r.blob();
        })
        .then(blob => {
            const pdfUrl = URL.createObjectURL(blob);

            const embed = document.createElement("embed");
            embed.src = pdfUrl + "#toolbar=0&navpanes=0&scrollbar=0";
            embed.type = "application/pdf";
            embed.classList.add("w-100", "h-100", "border-0", "rounded");

            document.getElementById("pdfContainer").appendChild(embed);

            $("#ViewPdf").modal("show");

            const val = $("#UserType").val() || "Loan";
            if (val === "Loan")
                fetchApplicationDetails(applicationId, "/OnlineApplication/GetApplicationDetails");
            else if (val === "Maturity")
                fetchApplicationDetails(applicationId, "/Claim/GetApplicationDetails");
        })
        .catch(err => {
            $("#loadingOverlay").addClass("d-none");
            console.error(err);
            alert("Error loading PDF: " + err.message);
        });
}
function fetchApplicationDetails(applicationId, endpoint) {
    currentApplicationData = {};
    $.ajax({
        url: endpoint,
        type: 'POST',
        data: { applicationId: applicationId },
        dataType: 'json',
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (response) {
            if (response.success) {
                currentApplicationData = response.data;

                updatePdfViewerInfo(response.data);
            } else {
                console.error('Failed to fetch application details:', response.message);
            }
        },
        error: function (xhr, status, error) {
            console.error('Error fetching application details:', error);
        }
    });
}
function updatePdfViewerInfo(applicationData) {
    const applicantName = applicationData.armyNo + " " + applicationData.rank + " " + applicationData.name;
    $('#ViewPdf .text-muted strong').text(applicantName);
}

//-----------Digital Sign Code Starts-----------------------------

async function GetTokenvalidatepersid2fa(IcNo, applnId, type) {
    try {
        const response = await fetch(
            "https://dgisapp.army.mil:55102/Temporary_Listen_Addresses/ValidatePersID2FA",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ "inputPersID": IcNo })
            }
        );

        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

        const data = await response.json();
        const validationResult = data?.ValidatePersID2FAResult;

        if (validationResult === true) {
            let url = '';

            if (type === 'Loan')
                url = "/OnlineApplication/MergePdf";
            else if (type === 'Maturity')
                url = "/Claim/MergePdf";
            else
                throw new Error(`Unknown type: ${type}`);

            await mergePdf(applnId, false, true, url, type);

        } else {
            hideLoader();
            await Swal.fire({
                title: "Alert!",
                text: "Army No is Not Matching. Please Insert Valid Token!",
                icon: "error"
            });
        }

    } catch (error) {
        hideLoader();
        console.error("ValidatePersID2FA failed:", error);
        await Swal.fire({
            title: "Error!",
            text: "Failed to communicate with signing service.",
            icon: "error"
        });
    }
}

async function mergePdf(applicationId, isRejected, isApproved, endpoint, category) {
    const token = document.querySelector('input[name="__RequestVerificationToken"]').value;

    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "RequestVerificationToken": token
        },
        body: new URLSearchParams({ applicationId, isRejected, isApproved })
    });

    if (!response.ok) {
        const status = response.status;
        let message = "Unable to process your request at this time.";
        if (status === 401) message = "Your session has expired. Please log in again.";
        else if (status === 403) message = "You do not have permission to perform this action.";

        await Swal.fire({ icon: "error", title: "Operation Failed", text: message });
        return;
    }

    const data = await response.json();
    console.log("Merge PDF response:", data);
    if (isApproved) {
        await DigitalSignByAPI(applicationId, category);  // ✅ use category

    } else if (isRejected) {
        await Swal.fire({ title: "Rejected!", text: "Application Rejected!", icon: "warning" });
        window.location.href = "/ApplicationRequest/UserApplicationList";

    } else if (data.success) {
        let url = '';
        if (category === "Maturity") url = "/Claim/GetPdfFilePath";
        else if (category === "Loan") url = "/OnlineApplication/GetPdfFilePath";
        else { console.warn("Unknown category:", category); return; }

        await OpenAction(applicationId, url, category);

    } else {
        await Swal.fire({ icon: "error", title: "Error", text: "Error generating PDF" });
    }
}

async function DigitalSignByAPI(applicationId, type) {

    try {
        const fetchThumbprintUrl = 'https://dgisapp.army.mil:55102/Temporary_Listen_Addresses/FetchUniqueTokenDetails';
        const tprint = await GetThumbprint(fetchThumbprintUrl);

        if (!tprint || tprint.length < 2)
            throw new Error("Invalid thumbprint");

        if (!tprint[1]) {

            hideLoader();

            await Swal.fire({
                title: "Token Expired!",
                text: "Please insert a valid token.",
                icon: "error"
            });

            return;
        }
        const fetchOcspcrlUrl = 'https://dgisapp.army.mil:55102/Temporary_Listen_Addresses/FetchTokenOCSPDetails';

        let isOcspValid = await FetchTokenOCSPCrlDetails(tprint, fetchOcspcrlUrl);
        if (isOcspValid === false) {
            hideLoader();
            Swal.fire({
                title: "Certificate Revoked",
                text: "Your Certificate has been revoked",
                icon: "error"
            });;
            return;
        }
        let URL = '';

        if (type === "Loan")
            URL = "/OnlineApplication/GetPdfFilePath";
        else if (type === "Maturity")
            URL = "/Claim/GetPdfFilePath";

        await getPdfFilePath(
            applicationId,
            tprint[0],
            URL,
            type
        );
    }
    catch (error) {

        hideLoader();
        console.error(error);

        Swal.fire({
            icon: "error",
            title: "Error",
            text: "Digital signature process failed."
        });
    }
}

function FetchTokenOCSPCrlDetails(tprint, fetchOcspcrlUrl) {
    return $.ajax({
        url: fetchOcspcrlUrl,
        type: 'GET',
        data: {ThumbPrint: tprint[0] }
    }).then(function (response) {
        if (response[0].OCSPCheck == true) {
            return true;
        }
        return false;
    }).catch(function (error) {
        return false;
    });
}

function GetThumbprint(fetchThumbprintUrl) {
    return $.ajax({
        url: fetchThumbprintUrl,
        type: 'GET'
    }).then(function (response) {
        if (response && response.length > 0 && response[0].Thumbprint) {
            return [response[0].Thumbprint, response[0].TokenValid];
        } else {
            throw new Error('Thumbprint not found in response');
        }
    }).catch(function (error) {
        hideLoader();
        console.error('Error fetching thumbprint:', error);
        throw error;
    });
}

function getPdfFilePath(applicationId, thumbprint, endpoint, type) {

    return $.ajax({
        url: endpoint,
        type: 'POST',
        data: { applicationId: applicationId },
        dataType: 'json',
        headers: {
            "RequestVerificationToken":
                $('input[name="__RequestVerificationToken"]').val()
        }
    }).then(function (response) {

        if (!response)
            throw new Error("PDF path not returned");

        return sendPDFToServer(
            response,
            thumbprint,
            type,
            applicationId
        );
    });
}

async function sendPDFToServer(filepath, thumbprint, type, applicationId) {

    const baseUrl = window.location.origin;
    const fullPath =
        `${stripTrailingSlashes(baseUrl)}/${stripLeadingSlashes(filepath)}`;
    const byteDigitalUrl = 'https://dgisapp.army.mil:55102/Temporary_Listen_Addresses/ByteDigitalSignAsync';
    return $.ajax({
        url: byteDigitalUrl,
        type: 'POST',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify([{
            Thumbprint: thumbprint,
            pdfpath: fullPath,
            XCoordinate: "450",
            YCoordinate: "20",
            Page: "1",
            CustomText: "Digital Signature"
        }])
    }).then(async function (response) {

        hideLoader();

        if (!response)
            throw new Error("Failed to sign PDF");

        const result = await Swal.fire({
            title: "Application Approved",
            text: "Application has been digitally signed successfully.",
            icon: "success",
            confirmButtonText: "OK",
            customClass: {
                popup: 'swal-success-theme',
                confirmButton: 'swal-confirm-green'
            },
            buttonsStyling: false
        });

        if (!result.isConfirmed)
            return;

        const fileName = filepath.split('/').pop();

        let savePdfUrl = '';
        let xmlUrl = '';

        if (type === "Loan") {
            savePdfUrl = "/OnlineApplication/SaveBase64ToFile";
            xmlUrl = "/ApplicationRequest/DataDigitalXmlSign";
        }
        else if (type === "Maturity") {
            savePdfUrl = "/Claim/SaveBase64ToFile";
            xmlUrl = "/ApplicationRequest/ClaimDataDigitalXmlSign";
        }

        // STEP 1
        await DataSignDigitaly(
            applicationId,
            xmlUrl,
            type
        );

        // STEP 2
        await SaveSignedPdf(
            response.Message,
            fileName,
            savePdfUrl
        );

        // STEP 3
        window.location.href =
            "/ApplicationRequest/UserApplicationList";
    });
}

function DataSignDigitaly(applicationId, endpoint, userType) {
    return $.ajax({
        url: endpoint,
        type: "POST",
        data: { applicationId },
        headers: {
            "RequestVerificationToken":
                $('input[name="__RequestVerificationToken"]').val()
        }
    }).then(function (data) {

        if (!data)
            throw new Error("No XML data received");

        return GetTokenSignXml(data, userType, applicationId);
    });
}

function SaveSignedPdf(base64String, fn, endpoint) {

    return $.ajax({
        url: endpoint,
        type: 'POST',
        dataType: 'json',
        data: {
            base64String: base64String,
            fileName: fn
        },
        headers: {
            "RequestVerificationToken":
                $('input[name="__RequestVerificationToken"]').val()
        }
    });
}

function GetTokenSignXml(xml, userType, applicationId) {

    let URL = '';

    if (userType === "Loan")
        URL = "/ApplicationRequest/SaveXML";
    else if (userType === "Maturity")
        URL = "/ApplicationRequest/SaveClaimXML";

    return SignXmlSendTOdatabase(xml, URL, userType);
}

async function SignXmlSendTOdatabase(xmlString, endpoint, userType) {
    const applnId = document.getElementById('spnapplicationId').innerHTML;
    const remarks = document.getElementById('txtRemark').value;
    const token = document.querySelector('input[name="__RequestVerificationToken"]').value;

    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "RequestVerificationToken": token
        },
        body: new URLSearchParams({
            applId: applnId,
            xmlResString: xmlString,
            remarks: remarks
        })
    });

    if (!response.ok) throw new Error(`SignXml HTTP error: ${response.status}`);
}

//-----------Digital Sign Code Ends-----------------------------

function stripTrailingSlashes(str) {
    let i = str.length;
    while (i > 0 && str[i - 1] === '/') i--;
    return str.slice(0, i);
}
function stripLeadingSlashes(str) {
    let i = 0;
    while (i < str.length && str[i] === '/') i++;
    return str.slice(i);
}
function rejectedApplication(applicationId, type) {
    let URL = '';
    let remarks = $("#txtRemark").val();
    if (type === 'Loan') {
        URL = "/ApplicationRequest/RejectXML";
    }
    else if (type === 'Maturity') {
        URL = "/ApplicationRequest/ClaimRejectXML";
    }

    $.ajax({
        url: URL,
        data: { applId: applicationId, rem: remarks },
        type: 'POST',
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (data) {

            if (type === 'Loan')
                URL = "/OnlineApplication/MergePdf";
            else if (type === 'Maturity')
                URL = "/Claim/MergePdf";

            mergePdf(applicationId, true, false, URL, type)
        },
        error: function () {
            swal.fire("Error!", "Something went wrong. Please try again.", "error");
        }
    });
}
function addBlurEffect() {
    const $modal1 = $('#ViewPdf');
    const $modal2 = $('#ApplicationAction');
    const $modal3 = $('#ApplicantHistoryModal');

    $modal2.on('show.bs.modal', function () {
        $modal1.find('.modal-content').addClass('modal-blur');
    });

    $modal2.on('hidden.bs.modal', function () {
        $modal1.find('.modal-content').removeClass('modal-blur');
    });

    $modal3.on('show.bs.modal', function () {
        $modal2.find('.modal-content').addClass('modal-blur');
    });
    $modal3.on('hidden.bs.modal', function () {
        $modal2.find('.modal-content').removeClass('modal-blur');
    });
}
function fetchApplicantData(armyNo) {
    console.log(armyNo);
    const usertype = $("#UserType").val();
    console.log(usertype);
    $.ajax({
        url: '/ApplicationRequest/GetApplicantHistory',
        type: 'POST',
        data: { armyNo: armyNo, usertype: usertype },
        dataType: 'json',
        headers: {
            "RequestVerificationToken": $('input[name="__RequestVerificationToken"]').val()
        },
        success: function (response) {
            if (response.success) {
                console.log(response.data);
                const applicantData = response.data[0] || {};
                $('#applicantName').text(applicantData.name || 'N/A');
                $('#applicantArmyNo').text(applicantData.armyNo || 'N/A');
                populateHistoryTable(response.data);

            } else {
                console.error('Failed to fetch applicant history:', response.message);
            }
        },
        error: function (xhr, status, error) {
            console.error('Error fetching applicant history:', error);
        }
    });
}
function populateHistoryTable(data) {
    const $tbody = $('#historyTableBody');
    $tbody.empty();

    if (data.length === 0) {
        $tbody.html('<tr><td colspan="6" class="text-center py-4 text-muted">No records found</td></tr>');
        return;
    }

    $.each(data, function (index, record) {
        const row = `
                        <tr>
                            <td class="text-center">${index + 1}.</td>
                            <td>${record.armyNo}</td>
                            <td>${record.name}</td>
                            <td>${record.applicationType}</td>
                            <td>
                                <span>
                                    ${record.presentStatus}
                                </span>
                            </td>
                            <td>${record.updatedOn}</td>
                        </tr>
                    `;
        $tbody.append(row);
    });

    $('#totalRecords').text(data.length);
}
function showLoader() {
    $("#global-loader").removeClass("d-none");
}
function hideLoader() {
    $("#global-loader").addClass("d-none");
}
