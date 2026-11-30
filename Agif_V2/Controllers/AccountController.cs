using Agif_V2.Helpers;
using ClosedXML.Excel;
using DataAccessLayer;
using DataAccessLayer.Interfaces;
using DataTransferObject.Helpers;
using DataTransferObject.Identitytable;
using DataTransferObject.Model;
using DataTransferObject.Request;
using DataTransferObject.Response;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Org.BouncyCastle.Crypto;
using Org.BouncyCastle.Ocsp;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Web;

namespace Agif_V2.Controllers
{
    public class AccountController : Controller
    {   public const string SessionKeySalt = "_Salt";
        private readonly ApplicationDbContext _db;
        private readonly IUserProfile _userProfile;
        private readonly IUserMapping _userMapping;
        private readonly Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly IMasterOnlyTable _masterOnlyTable;
        private readonly AsymmetricEncryption _rsa;
        private readonly RoleManager<ApplicationRole> _roleManager;
        private readonly IConfiguration _configuration;

        public AccountController(Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> userManager, SignInManager<ApplicationUser> signInManager, ApplicationDbContext db, IUserProfile userProfile, IUserMapping userMapping, IMasterOnlyTable _masterOnlyTable,AsymmetricEncryption rsa, RoleManager<ApplicationRole> roleManager, IConfiguration configuration)
        {
            _signInManager = signInManager;
            _userManager = userManager;
            _userProfile = userProfile;
            _userMapping = userMapping;
            _db = db;
            this._masterOnlyTable = _masterOnlyTable;
            _rsa = rsa;
            _roleManager = roleManager;
            _configuration = configuration;
        }

        public IActionResult Login()
        {
            string dd = AESEncrytDecry.GetSalt();
            HttpContext.Session.SetString(SessionKeySalt, dd);
            ViewBag.hdns = dd;
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Login(LoginViewModel model)
        {
            if (!string.IsNullOrEmpty(model.UserName) && !string.IsNullOrEmpty(model.Password))
            {
                var salt = HttpContext.Session.GetString(SessionKeySalt);
                if(string.IsNullOrEmpty(salt))
                {

                    salt = AESEncrytDecry.GetSalt();
                    HttpContext.Session.SetString(SessionKeySalt, salt);
                    ModelState.AddModelError("", "Session expired. Please refresh the page.");
                    return View(model);
                }
                ViewBag.hdns = salt;

                var decryptedUser = AESEncrytDecry.DecryptAES(model.UserName.Trim(), salt);
                var decryptedPass = AESEncrytDecry.DecryptAES(model.Password.Trim(), salt);

                if (decryptedUser == null || decryptedPass == null)
                {
                    ModelState.AddModelError("", "Security validation failed. Please refresh the page.");
                    HttpContext.Session.Remove("LoginPrivateKey");
                    return View(model);
                }

                model.UserName = decryptedUser;
                model.Password = decryptedPass;

                ModelState.Clear();
                TryValidateModel(model);
            }

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var user = await GetUserAsync(model.UserName);
            if (user == null)
            {
                return HandleInvalidUserName(model);
            }

            if (await _userManager.IsLockedOutAsync(user))
            {
                return await HandleLockedOutUser(model, user);
            }

            var result = await SignInUserAsync(model, user);
            if (result.Succeeded)
            {
                HttpContext.Session.Remove("LoginPrivateKey");
                return await HandleSuccessfulLogin(user, model);
            }

            return await HandleFailedLogin(result, model, user);
        }
        private async Task<LoginViewModel> PopulateLockoutInfo(LoginViewModel model, ApplicationUser user)
        {
            if (user != null)
            {
                var lockoutEnd = await _userManager.GetLockoutEndDateAsync(user);
                var failedAttempts = await _userManager.GetAccessFailedCountAsync(user);
                var maxAttempts = _userManager.Options.Lockout.MaxFailedAccessAttempts;

                model.IsLockedOut = await _userManager.IsLockedOutAsync(user);
                model.LockoutEnd = lockoutEnd?.DateTime;
                model.FailedAttempts = failedAttempts;
                model.MaxAllowedAttempts = maxAttempts;

                if (model.IsLockedOut && lockoutEnd.HasValue)
                {
                    var timeRemaining = lockoutEnd.Value.Subtract(DateTimeOffset.UtcNow);
                    if (timeRemaining.TotalMinutes > 60)
                    {
                        model.LockoutMessage = $"Account locked for {Math.Ceiling(timeRemaining.TotalHours)} hour(s).";
                    }
                    else if (timeRemaining.TotalSeconds > 0)
                    {
                        model.LockoutMessage = $"Account locked for {Math.Ceiling(timeRemaining.TotalMinutes)} minute(s).";
                    }
                    else
                    {
                        model.LockoutMessage = "Account lockout has expired. Please try again.";
                    }
                }
            }

            return model;
        }


        private async Task<ApplicationUser?> GetUserAsync(string userName)
        {
            return await _userManager.FindByNameAsync(userName);
        }


        private IActionResult HandleInvalidUserName(LoginViewModel model)
        {
            ModelState.AddModelError(string.Empty, "Invalid username or password.");
            TempData["UserName"] = model.UserName;
            return RedirectToAction("Register", "Account");
        }


        private async Task<IActionResult> HandleLockedOutUser(LoginViewModel model, ApplicationUser user)
        {
            model = await PopulateLockoutInfo(model, user);
            return View(model);
        }

        private async Task<Microsoft.AspNetCore.Identity.SignInResult> SignInUserAsync(LoginViewModel model, ApplicationUser user)
        {
            user.SecurityStamp = Guid.NewGuid().ToString();
            await _userManager.UpdateAsync(user);
            await _signInManager.SignOutAsync(); // Clear any existing session/cookies

            return await _signInManager.PasswordSignInAsync(
                model.UserName,
                model.Password,
                model.RememberMe,
                lockoutOnFailure: true // Enable lockout on failure
            );
        }

        private async Task<IActionResult> HandleSuccessfulLogin(ApplicationUser user, LoginViewModel model)
        {
            await _userManager.ResetAccessFailedCountAsync(user);

            var roles = await _userManager.GetRolesAsync(user);
            var profile = await _userProfile.GetUserAllDetails(model.UserName);
            string role = roles.Contains("Admin") ? "Admin" : roles.FirstOrDefault() ?? "User";
            var roleEntry = await _roleManager.FindByNameAsync(role);
            int finalRoleId = 0;
            if (roleEntry != null)
            {
                int.TryParse(roleEntry.Id.ToString(), out finalRoleId);
            }

            SessionUserDTO sessionUserDTO = new SessionUserDTO
            {
                UserName = user.UserName ?? string.Empty,
                UserId = user.Id,
                ProfileId = profile.ProfileId,
                MappingId = profile.MappingId,
                Role = role,
                RankName = profile.RankName ?? string.Empty,
                ArmyNo = profile.ArmyNo ?? string.Empty,
                name = profile.ProfileName ?? string.Empty,
            };

            DTOLoginLogs loginLog = new DTOLoginLogs
            {
                UserId = user.Id,
                ProfileId = profile.ProfileId,
                RoleId = finalRoleId,
                LoginOn = DateTime.Now,
                IpAddress = GetClientIp()
            };

            var Result = await _userProfile.SaveLoginLogs(loginLog);
            if (!Result)
            {
                // Intentional: We do not want to block the user login 
                // even if the audit log fails to save.
            }


            Helpers.SessionExtensions.SetObject(HttpContext.Session, "User", sessionUserDTO);

            if (roles.Contains("LoanAdmin") || roles.Contains("ClaimAdmin") || roles.Contains("Admin"))
            {
                return RedirectToAction("Index", "Home");
            }

            if (profile == null)
            {
                TempData["Message"] = "User mapping not found. Please contact administrator.";
                return RedirectToAction("Message", "Default");
            }

            bool isCOActive = profile.IsCOActive;
            if (!isCOActive)
            {
                return RedirectToAction("COContactUs", "Default");
            }

            HttpContext.Session.SetString("UserGUID", user.Id.ToString());
            //return RedirectToAction("Index", "Default");
            return RedirectToAction("Index", "Home");

        }

        private async Task<IActionResult> HandleFailedLogin(Microsoft.AspNetCore.Identity.SignInResult result, LoginViewModel model, ApplicationUser user)
        {
            if (result.IsLockedOut)
            {
                model = await PopulateLockoutInfo(model, user);
                TempData["LoginMessage"] = "Your account has been locked due to multiple failed login attempts. Please try again later or contact the administrator.";
                return RedirectToAction("Login", "Account");
            }

            if (result.IsNotAllowed)
            {
                TempData["LoginMessage"] = "Your account is not allowed to sign in. Please contact administrator.";
                return RedirectToAction("Login", "Account");
            }

            var updatedFailedAttempts = await _userManager.GetAccessFailedCountAsync(user);
            var remainingAttempts = _userManager.Options.Lockout.MaxFailedAccessAttempts - updatedFailedAttempts;

            if (remainingAttempts > 0)
            {
                TempData["LoginMessage"] = $"Invalid username or password. {remainingAttempts} attempt(s) remaining before your account is locked.";
            }
            else
            {
                TempData["LoginMessage"] = "Your account has been locked due to multiple failed login attempts. Please contact the administrator.";
            }

            return RedirectToAction("Login", "Account");
        }
        public IActionResult Register()
        {

            string dd = AESEncrytDecry.GetSalt();
            HttpContext.Session.SetString(SessionKeySalt, dd);
            ViewBag.hdns = dd;
            DTOuserProfile userProfileDTO = new DTOuserProfile();

            TempData.Keep("UserName");
            return View(userProfileDTO);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Register(string EncryptedData)
        {
            var keyBase64 = HttpContext.Session.GetString(SessionKeySalt);
            if (string.IsNullOrEmpty(keyBase64))
            {
                return BadRequest("Session expired. Please refresh the page.");
            }

            string decryptedJson;
            try
            {
                decryptedJson = AESEncrytDecry.DecryptAES(EncryptedData, keyBase64);
                decryptedJson = decryptedJson.Trim('\0', ' ');
            }
            catch (CryptographicException)
            {
                return BadRequest("Invalid or tampered data.");
            }

            DTOuserProfile signUpDto;
            try
            {
                var options = new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true,
                    NumberHandling = System.Text.Json.Serialization.JsonNumberHandling.AllowReadingFromString
                };
                options.Converters.Add(new Agif_V2.Helpers.FlexibleDateTimeConverter());
                options.Converters.Add(new Agif_V2.Helpers.FlexibleDecimalConverter());

                signUpDto = System.Text.Json.JsonSerializer.Deserialize<DTOuserProfile>(decryptedJson, options);

                ModelState.Clear();
                TryValidateModel(signUpDto);
            }
            catch (Exception ex)
            {
                ModelState.AddModelError("", "Security error: Failed to process the registration payload.");
                return View(new DTOuserProfile());
            }

            if (!ModelState.IsValid)
                return View(signUpDto);

            await using var transaction = await _db.Database.BeginTransactionAsync();
            try
            {
                var newUser = new ApplicationUser
                {
                    UserName = signUpDto.userName,
                    Email = signUpDto.Email,
                    PhoneNumber = signUpDto.MobileNo,
                    UpdatedOn = DateTime.Now
                };

                var defaultPassword = _configuration["Logging:SecuritySettings:DefaultUserPassword"];
                var result = await _userManager.CreateAsync(newUser, defaultPassword);

                if (!result.Succeeded)
                {
                    await transaction.RollbackAsync();
                    foreach (var error in result.Errors)
                        ModelState.AddModelError("", error.Description);
                    return View(signUpDto);
                }

                var roleResult = await _userManager.AddToRoleAsync(newUser, "UnitCdr");
                if (!roleResult.Succeeded)
                {
                    await transaction.RollbackAsync();
                    ModelState.AddModelError("", "Failed to assign role. Please try again.");
                    return View(signUpDto);
                }

                var userProfile = new UserProfile
                {
                    ArmyNo = signUpDto.ArmyNo,
                    Name = signUpDto.Name,
                    rank = signUpDto.rank,
                    regtCorps = signUpDto.regtCorps,
                    ApptId = signUpDto.ApptId,
                    IsActive = false,
                    UpdatedOn = DateTime.Now
                };
                await _userProfile.Add(userProfile);
                await _db.SaveChangesAsync();

                var existingMapping = await _userMapping.GetUnitDetails(signUpDto.UnitId);
                var userMapping = new UserMapping
                {
                    UserId = Convert.ToInt32(await _userManager.GetUserIdAsync(newUser)),
                    IsActive = false,
                    ProfileId = userProfile.ProfileId,
                    UnitId = signUpDto.UnitId,
                    UpdatedOn = DateTime.Now,
                    IsFmn = signUpDto.DteFmn,
                    IsPrimary = existingMapping == null
                };
                await _userMapping.Add(userMapping);
                await _db.SaveChangesAsync();

                await transaction.CommitAsync();

                return RedirectToAction("COContactUs", "Default");
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                ModelState.AddModelError("", "Registration failed due to an unexpected error. Please try again.");
                return View(signUpDto);
            }
        }

        [Authorize(Roles = "Admin,LoanAdmin")]
        public IActionResult GetAllUsers(bool status)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest("Invalid request.");
            }

            ViewBag.UserStatus = status;
            SessionUserDTO? dTOTempSession = Helpers.SessionExtensions.GetObject<SessionUserDTO>(HttpContext.Session, "User");
            if (dTOTempSession == null || dTOTempSession.ProfileId <= 0)
            {
                return Unauthorized("Session expired or invalid user session.");
            }
            return View(dTOTempSession);
        }
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> GetAllUsersListPaginated(DTODataTableRequest request, string status = "")
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var invalidResponse = CreateResponse(0, 0, 0, new List<DTOUserProfileResponse>());
                    return Json(invalidResponse);
                }
                bool userStatus = GetUserStatus(status);

                var query = _userProfile.GetAllUser(userStatus);

                var totalRecords = await query.CountAsync();

                query = ApplySearchFilter(query, request.searchValue);
                var filteredRecords = await query.CountAsync();

                query = ApplySorting(query, request.sortColumn, request.sortDirection);

                var paginatedData = await query.Skip(request.Start).Take(request.Length).ToListAsync();

                foreach (var userProfile in paginatedData)
                {
                    userProfile.EmailId = MaskEmailAddress(userProfile.EmailId);
                }

                var responseData = CreateResponse(request.Draw, totalRecords, filteredRecords, paginatedData);

                return Json(responseData);
            }
            catch (Exception)
            {
                var responseData = CreateResponse(0, 0, 0, new List<DTOUserProfileResponse>());
                return Json(responseData);
            }

        }
        private string MaskEmailAddress(string email)
        {
            if (string.IsNullOrEmpty(email) || !email.Contains("@"))
            {
                return email;
            }

            var parts = email.Split('@');
            var localPart = parts[0];
            var domain = parts[1];

            var visibleLength = 1;

            if (localPart.Length <= visibleLength)
            {
                return $"{localPart}@{domain}";
            }

            var visiblePart = localPart.Substring(0, visibleLength);
            var maskedPart = new string('*', localPart.Length - visibleLength);

            return $"{visiblePart}{maskedPart}@{domain}";
        }

        private bool GetUserStatus(string status)
        {
            if (string.IsNullOrEmpty(status)) return false;
            return string.Equals(status, "true", StringComparison.OrdinalIgnoreCase);
        }

        private static string EscapeLike(string input)
        {
            return input.Replace("[", "[[]").Replace("%", "[%]").Replace("_", "[_]");
        }

        private IQueryable<DTOUserProfileResponse> ApplySearchFilter(
            IQueryable<DTOUserProfileResponse> query, string? searchValue)
        {
            if (string.IsNullOrWhiteSpace(searchValue)) return query;

            var s = EscapeLike(searchValue.Trim()); 
            var pattern = $"%{s}%";


            return query.Where(x =>
            EF.Functions.Like(x.DomainId ?? "", pattern) ||
                EF.Functions.Like(x.EmailId ?? "", pattern) ||
                EF.Functions.Like(x.MobileNo ?? "", pattern) ||
                EF.Functions.Like(x.ArmyNo ?? "", pattern) ||
                EF.Functions.Like(x.UnitName ?? "", pattern) ||
                EF.Functions.Like(x.AppointmentName ?? "", pattern) ||
                EF.Functions.Like(x.RegtName ?? "", pattern)
            );
        }
        private IQueryable<DTOUserProfileResponse> ApplySorting(IQueryable<DTOUserProfileResponse> query, string sortColumn, string sortDirection)
        {
            if (string.IsNullOrEmpty(sortColumn) || string.IsNullOrEmpty(sortDirection)) return query;

            bool ascending = sortDirection.ToLower() == "asc";

            var sortMap = new Dictionary<string, Func<IQueryable<DTOUserProfileResponse>, IOrderedQueryable<DTOUserProfileResponse>>>
          {
           { "profilename", q => ascending ? q.OrderBy(x => x.ProfileName) : q.OrderByDescending(x => x.ProfileName) },
           { "emailid", q => ascending ? q.OrderBy(x => x.EmailId) : q.OrderByDescending(x => x.EmailId) },
           { "mobileno", q => ascending ? q.OrderBy(x => x.MobileNo) : q.OrderByDescending(x => x.MobileNo) },
           { "armyno", q => ascending ? q.OrderBy(x => x.ArmyNo) : q.OrderByDescending(x => x.ArmyNo) },
           { "unitname", q => ascending ? q.OrderBy(x => x.UnitName) : q.OrderByDescending(x => x.UnitName) },
           { "appointmentname", q => ascending ? q.OrderBy(x => x.AppointmentName) : q.OrderByDescending(x => x.AppointmentName) },
           { "regtname", q => ascending ? q.OrderBy(x => x.RegtName) : q.OrderByDescending(x => x.RegtName) },
           { "isactive", q => ascending ? q.OrderBy(x => x.IsActive) : q.OrderByDescending(x => x.IsActive) },
           { "isprimary", q => ascending ? q.OrderBy(x => x.IsPrimary) : q.OrderByDescending(x => x.IsPrimary) },
           { "isfmn", q => ascending ? q.OrderBy(x => x.IsFmn) : q.OrderByDescending(x => x.IsFmn) }
         };

            return sortMap.ContainsKey(sortColumn.ToLower()) ? sortMap[sortColumn.ToLower()](query) : query;
        }

        private DTODataTablesResponse<DTOUserProfileResponse> CreateResponse(int draw, int totalRecords, int filteredRecords, List<DTOUserProfileResponse> data)
        {
            return new DTODataTablesResponse<DTOUserProfileResponse>
            {
                draw = draw,
                recordsTotal = totalRecords,
                recordsFiltered = filteredRecords,
                data = data
            };
        }
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteUser(string domainId, int profileId)
        {
            try
            {
                var result = await _userProfile.DeleteUserAsync(domainId, profileId);

                if (result)
                {
                    return Json(new
                    {
                        success = true,
                        message = "User deleted successfully"
                    });
                }
                else
                {
                    return Json(new
                    {
                        success = false,
                        message = "User not found or could not be deleted"
                    });
                }
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "An error occurred while deleting the user"
                });
            }
        }

        [HttpPost]
        public async Task<IActionResult> ExportAllUsersToExcel(string status)
        {
            try
            {
                bool userStatus = (status.ToLower() == "true")?true:false;
                if (!string.IsNullOrEmpty(status))
                {
                    userStatus = status.Equals("true", StringComparison.CurrentCultureIgnoreCase);
                }

                var queryableData = _userProfile.GetAllUser(userStatus);
                var userList =  await queryableData.ToListAsync();

                string filePassword = DateTime.Now.ToString("ddMMyyyy");  

                using (var workbook = new XLWorkbook())
                {
                    var worksheet = workbook.Worksheets.Add("Users");

                    worksheet.Protect(filePassword);

                    worksheet.Cell(1, 1).Value = "S.No.";
                    worksheet.Cell(1, 2).Value = "User Name";
                    worksheet.Cell(1, 3).Value = "Army No";
                    worksheet.Cell(1, 4).Value = "Unit Cdr Name";
                    worksheet.Cell(1, 5).Value = "Appointment Name";
                    worksheet.Cell(1, 6).Value = "Unit Name";
                    worksheet.Cell(1, 7).Value = "Mobile No";
                    worksheet.Cell(1, 8).Value = "Email Id";
                    worksheet.Cell(1, 9).Value = "Registered Date";
                    worksheet.Cell(1, 10).Value = "User Type";
                    worksheet.Cell(1, 11).Value = "Active Status";

                    int row = 2;
                    foreach (var user in userList)
                    {
                        worksheet.Cell(row, 1).Value = row - 1;
                        worksheet.Cell(row, 2).Value = user.DomainId;
                        worksheet.Cell(row, 3).Value = user.ArmyNo;
                        worksheet.Cell(row, 4).Value = user.ProfileName;
                        worksheet.Cell(row, 5).Value = user.AppointmentName;
                        worksheet.Cell(row, 6).Value = user.UnitName;
                        worksheet.Cell(row, 7).Value = user.MobileNo;
                        worksheet.Cell(row, 8).Value = user.EmailId;
                        worksheet.Cell(row, 9).Value = user.UpdatedOn;
                        worksheet.Cell(row, 10).Value = user.IsPrimary? "Primary" : "Secondary";
                        worksheet.Cell(row, 11).Value = user.IsActive ? "Active" : "Inactive";
                        row++;
                    }

                    using (var stream = new MemoryStream())
                    {
                        workbook.SaveAs(stream);
                        var fileContents = stream.ToArray();
                        return File(fileContents, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "UsersList.xlsx");
                    }
                }
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "An error occurred while exporting the data."});
            }
        }

        public async Task<ActionResult> GetALLByUnitName(string UnitName)
        {

            var ret = await _masterOnlyTable.GetALLByUnitName(UnitName);
            return Json(ret);

        }
        private string GetClientIp()
        {
            var forwardedHeader = HttpContext.Request.Headers["X-Forwarded-For"].FirstOrDefault();

            if (!string.IsNullOrEmpty(forwardedHeader))
            {
                return forwardedHeader.Split(',')[0].Trim();
            }

            return HttpContext.Connection.RemoteIpAddress?.ToString() ?? string.Empty;
        }

        [HttpPost]
        public async Task<JsonResult> UpdateUserStatus(string domainId, bool isActive)
        {
            if (!ModelState.IsValid)
            {
                return Json("Invalid request");
            }
            var sessionUser = Helpers.SessionExtensions.GetObject<SessionUserDTO>(HttpContext.Session, "User");

            string? ip = GetClientIp();
            if (string.IsNullOrWhiteSpace(domainId))
            {
                return Json(new { success = false, message = "Domain ID cannot be null or empty." });
            }

            var userProfile = await _userProfile.GetByUserName(domainId);
            if (userProfile == null)
            {
                return Json(new { success = false, message = "User not found." });
            }

            var userMapping = (await _userMapping.GetByProfileId(userProfile.ProfileId)).FirstOrDefault();
            if (userMapping == null)
            {
                return Json(new { success = false, message = "User mapping not found." });
            }

            bool result = await _userProfile.SaveApprovedLogs(sessionUser.UserId, ip, isActive, userProfile.ProfileId);

            userMapping.IsActive = isActive;
            userMapping.UpdatedOn = DateTime.Now;
            await _userMapping.Update(userMapping);

            return Json(new { success = true });
        }

        public async Task<IActionResult> FinalLogout()
        {
            
            HttpContext.Session.Remove("User");

            var user = await _userManager.GetUserAsync(User);

            if (user != null)
            {
                await _userManager.UpdateSecurityStampAsync(user); // invalidate all cookies
            }

            await _signInManager.SignOutAsync();

            HttpContext.Session.Clear();

            Response.Cookies.Delete(".AspNetCore.Identity.Application");
            Response.Cookies.Delete(".AspNetCore.Session");

            return View();
        }
        [HttpPost]
        public async Task<JsonResult> UpdateUserPrimary(string domainId, bool isPrimary)
        {
            if (!ModelState.IsValid)
            {
                return Json(new { success = false, message = "Invalid request." });
            }

            if (string.IsNullOrWhiteSpace(domainId))
            {
                return Json(new { success = false, message = "Domain ID cannot be null or empty." });
            }

            var userProfile = await _userProfile.GetByUserName(domainId);
            if (userProfile == null)
            {
                return Json(new { success = false, message = "User not found." });
            }

            var userMapping = (await _userMapping.GetByProfileId(userProfile.ProfileId)).FirstOrDefault();
            if (userMapping == null)
            {
                return Json(new { success = false, message = "User mapping not found." });
            }

            var unitId = userMapping.UnitId;

            if (isPrimary)
            {
                var allUserMappings = await _userMapping.GetByUnitId(unitId);
                foreach (var mapping in allUserMappings)
                {
                    if (mapping.MappingId != userMapping.MappingId)
                    {
                        mapping.IsPrimary = false; // Set other mappings to non-primary
                        await _userMapping.Update(mapping);
                    }
                }

                userMapping.IsPrimary = true;
                await _userMapping.Update(userMapping);
            }

            return Json(new { success = true });
        }

        [HttpPost]
        public async Task<JsonResult> UpdateUserFormation(string domainId, bool isActive)
        {
            if (!ModelState.IsValid)
            {
                return Json("Invalid request");
            }
            var sessionUser = Helpers.SessionExtensions.GetObject<SessionUserDTO>(HttpContext.Session, "User");

            string? ip = GetClientIp();
            if (string.IsNullOrWhiteSpace(domainId))
            {
                return Json(new { success = false, message = "Domain ID cannot be null or empty." });
            }

            var userProfile = await _userProfile.GetByUserName(domainId);
            if (userProfile == null)
            {
                return Json(new { success = false, message = "User not found." });
            }

            var userMapping = (await _userMapping.GetByProfileId(userProfile.ProfileId)).FirstOrDefault();
            if (userMapping == null)
            {
                return Json(new { success = false, message = "User mapping not found." });
            }


            userMapping.IsFmn = isActive;
            await _userMapping.Update(userMapping);

            return Json(new { success = true });
        }

        public async Task<IActionResult> CheckIsCoRegister(int unitId)
        {
            if (!ModelState.IsValid)
            {
                return Json(0);
            }
            try
            {
                var ret = await _userMapping.GetActiveUnitId(unitId);
                if (ret == null || !ret.Any())
                {
                    return Json(0);
                }
                else
                {
                    return Json(1);
                }
            }
            catch (Exception)
            {
                return Json(0);
            }

        }

        [HttpPost]
        public async Task<ActionResult> GetUnitById(int UnitId)
        {
            if (!ModelState.IsValid)
            {
                return Json("Invalid request");
            }

            try
            {
                if (UnitId > 0)
                {
                    var unit = await _db.MUnits.FirstOrDefaultAsync(i => i.UnitId == UnitId);
                    if (unit != null)
                    {
                        return Json(unit.UnitName);
                    }
                    else
                    {
                        return Json("Unit not found");
                    }
                }
                return Json(0);
            }
            catch (Exception)
            {
                return Json(0);
            }
        }

        public class Log
        {
            public string NameId { get; set; }
            public string SAMLRole { get; set; }

            public string AppName { get; set; }
            public string DomainId { get; set; }

        }

    }
}
