<?php
/**
 * Adoption Complete Features API
 * Application, Payments, Background Check, Quiz, Agreements, Follow-ups
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    $method = $_SERVER['REQUEST_METHOD'];
    $resource = isset($_GET['resource']) ? $_GET['resource'] : 'application';
    
    switch ($resource) {
        case 'application':
            handleApplication($db, $user, $method);
            break;
        case 'quiz':
            handleCompatibilityQuiz($db, $user, $method);
            break;
        case 'payment':
            handlePayment($db, $user, $method);
            break;
        case 'agreement':
            handleAgreement($db, $user, $method);
            break;
        case 'followup':
            handleFollowup($db, $user, $method);
            break;
        default:
            Response::badRequest("Invalid resource");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * ADOPTION APPLICATION FORM
 */
function handleApplication($db, $user, $method) {
    switch ($method) {
        case 'POST':
            createApplication($db, $user);
            break;
        case 'GET':
            getApplications($db, $user);
            break;
        case 'PUT':
            updateApplication($db, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function createApplication($db, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    $required = ['adoption_request_id', 'pet_id', 'full_name', 'phone', 'email', 
                 'address', 'housing_type', 'why_adopt'];
    $errors = Validator::validateRequired((array)$data, $required);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Validate email
    if (!filter_var($data->email, FILTER_VALIDATE_EMAIL)) {
        Response::validationError(['email' => 'Invalid email address']);
    }
    
    // Use user ID directly as applicant ID
    $applicantId = $user['id'];
    
    // Check if application already exists
    $checkQuery = "SELECT id FROM adoption_applications 
                   WHERE adoption_request_id = :request_id AND applicant_id = :applicant_id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute([
        'request_id' => $data->adoption_request_id,
        'applicant_id' => $applicantId
    ]);
    
    if ($stmt->fetch()) {
        Response::validationError(['application' => 'You already submitted an application for this pet']);
    }
    
    // Create application
    $insertQuery = "INSERT INTO adoption_applications 
                   (adoption_request_id, pet_id, applicant_id, full_name, date_of_birth,
                    occupation, phone, email, address, city, housing_type, housing_ownership,
                    landlord_approval, household_members, has_children, children_ages, other_pets,
                    previous_pet_experience, why_adopt, daily_care_plan, time_commitment_hours,
                    veterinarian_reference, personal_reference_1, personal_reference_2,
                    annual_income_range, can_afford_vet_care, pet_insurance_planned)
                   VALUES 
                   (:request_id, :pet_id, :applicant_id, :name, :dob,
                    :occupation, :phone, :email, :address, :city, :housing_type, :ownership,
                    :landlord, :household, :children, :children_ages, :other_pets,
                    :experience, :why, :care_plan, :time_hours,
                    :vet_ref, :ref1, :ref2,
                    :income, :afford_vet, :insurance)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'request_id' => $data->adoption_request_id,
        'pet_id' => $data->pet_id,
        'applicant_id' => $applicantId,
        'name' => $data->full_name,
        'dob' => $data->date_of_birth ?? null,
        'occupation' => $data->occupation ?? null,
        'phone' => $data->phone,
        'email' => $data->email,
        'address' => $data->address,
        'city' => $data->city ?? null,
        'housing_type' => $data->housing_type,
        'ownership' => $data->housing_ownership ?? null,
        'landlord' => $data->landlord_approval ?? false,
        'household' => $data->household_members ?? 1,
        'children' => $data->has_children ?? false,
        'children_ages' => $data->children_ages ?? null,
        'other_pets' => $data->other_pets ?? null,
        'experience' => $data->previous_pet_experience ?? null,
        'why' => $data->why_adopt,
        'care_plan' => $data->daily_care_plan ?? null,
        'time_hours' => $data->time_commitment_hours ?? null,
        'vet_ref' => $data->veterinarian_reference ?? null,
        'ref1' => $data->personal_reference_1 ?? null,
        'ref2' => $data->personal_reference_2 ?? null,
        'income' => $data->annual_income_range ?? null,
        'afford_vet' => $data->can_afford_vet_care ?? true,
        'insurance' => $data->pet_insurance_planned ?? false
    ]);
    
    $applicationId = $db->lastInsertId();
    
    // Update adoption request
    $updateQuery = "UPDATE adoption_requests SET has_application = TRUE WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['id' => $data->adoption_request_id]);
    
    Response::created([
        'application_id' => $applicationId,
        'message' => 'Application submitted successfully'
    ]);
}

/**
 * COMPATIBILITY QUIZ
 */
function handleCompatibilityQuiz($db, $user, $method) {
    if ($method !== 'POST') {
        Response::badRequest("Only POST allowed");
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->application_id)) {
        Response::badRequest("application_id required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT aa.*, po.id as user_id 
                   FROM adoption_applications aa
                   JOIN users po ON aa.applicant_id = po.id
                   WHERE aa.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->application_id]);
    $app = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$app || $app['user_id'] != $user['id']) {
        Response::forbidden("Not your application");
    }
    
    // Calculate compatibility score
    $score = calculateCompatibilityScore($data);
    
    // Save quiz
    $insertQuery = "INSERT INTO adoption_compatibility_quiz 
                   (application_id, activity_level, living_space_size, yard_available, time_at_home,
                    pet_training_experience, grooming_willingness, preferred_energy_level,
                    preferred_size, preferred_age, special_needs_acceptance, long_term_commitment,
                    relocation_plan, emergency_plan, total_score, match_percentage)
                   VALUES 
                   (:app_id, :activity, :space, :yard, :time_home,
                    :training, :grooming, :energy, :size, :age, :special, :commitment,
                    :relocation, :emergency, :score, :match)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'app_id' => $data->application_id,
        'activity' => $data->activity_level,
        'space' => $data->living_space_size,
        'yard' => $data->yard_available ?? false,
        'time_home' => $data->time_at_home,
        'training' => $data->pet_training_experience,
        'grooming' => $data->grooming_willingness,
        'energy' => $data->preferred_energy_level,
        'size' => $data->preferred_size,
        'age' => $data->preferred_age,
        'special' => $data->special_needs_acceptance ?? false,
        'commitment' => $data->long_term_commitment ?? 15,
        'relocation' => $data->relocation_plan ?? null,
        'emergency' => $data->emergency_plan ?? null,
        'score' => $score['total_score'],
        'match' => $score['match_percentage']
    ]);
    
    // Update application
    $updateQuery = "UPDATE adoption_applications SET compatibility_score = :score WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['score' => $score['total_score'], 'id' => $data->application_id]);
    
    Response::created([
        'quiz_id' => $db->lastInsertId(),
        'total_score' => $score['total_score'],
        'match_percentage' => $score['match_percentage'],
        'message' => 'Quiz completed successfully'
    ]);
}

function calculateCompatibilityScore($data) {
    $score = 0;
    $maxScore = 100;
    
    // Activity level scoring
    $activityScore = ['very_active' => 25, 'active' => 20, 'moderate' => 15, 'low' => 10];
    $score += $activityScore[$data->activity_level] ?? 0;
    
    // Living space
    $spaceScore = ['very_large' => 25, 'large' => 20, 'medium' => 15, 'small' => 10];
    $score += $spaceScore[$data->living_space_size] ?? 0;
    
    // Yard
    if ($data->yard_available ?? false) $score += 10;
    
    // Time at home
    $timeScore = ['always' => 20, 'most_day' => 15, 'part_time' => 10, 'rarely' => 5];
    $score += $timeScore[$data->time_at_home] ?? 0;
    
    // Training experience
    $trainingScore = ['expert' => 20, 'good' => 15, 'some' => 10, 'none' => 5];
    $score += $trainingScore[$data->pet_training_experience] ?? 0;
    
    // Match percentage (simplified - in real app, compare with specific pet needs)
    $matchPercentage = min(100, round(($score / $maxScore) * 100));
    
    return [
        'total_score' => $score,
        'match_percentage' => $matchPercentage
    ];
}

/**
 * ADOPTION PAYMENT
 */
function handlePayment($db, $user, $method) {
    if ($method !== 'POST') {
        Response::badRequest("Only POST allowed");
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    $required = ['adoption_request_id', 'pet_id', 'amount', 'payment_method'];
    $errors = Validator::validateRequired((array)$data, $required);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Use user ID directly
    $payerId = $user['id'];
    
    // Generate receipt number
    $receiptNumber = 'ADOPT-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
    
    // Create payment record
    $insertQuery = "INSERT INTO adoption_payments 
                   (adoption_request_id, pet_id, payer_id, amount, payment_method,
                    payment_status, receipt_number, adoption_fee, veterinary_fee, 
                    processing_fee, payment_date)
                   VALUES 
                   (:request_id, :pet_id, :payer_id, :amount, :method,
                    :status, :receipt, :adoption_fee, :vet_fee, :processing_fee, NOW())";
    
    $adoptionFee = $data->adoption_fee ?? $data->amount;
    $vetFee = $data->veterinary_fee ?? 0;
    $processingFee = $data->processing_fee ?? 0;
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'request_id' => $data->adoption_request_id,
        'pet_id' => $data->pet_id,
        'payer_id' => $payerId,
        'amount' => $data->amount,
        'method' => $data->payment_method,
        'status' => 'completed', // In real app, would be 'pending' until confirmed
        'receipt' => $receiptNumber,
        'adoption_fee' => $adoptionFee,
        'vet_fee' => $vetFee,
        'processing_fee' => $processingFee
    ]);
    
    // Update adoption request
    $updateQuery = "UPDATE adoption_requests SET payment_completed = TRUE WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['id' => $data->adoption_request_id]);
    
    Response::created([
        'payment_id' => $db->lastInsertId(),
        'receipt_number' => $receiptNumber,
        'amount' => $data->amount,
        'status' => 'completed',
        'message' => 'Payment processed successfully'
    ]);
}

/**
 * ADOPTION AGREEMENT
 */
function handleAgreement($db, $user, $method) {
    if ($method === 'POST') {
        signAgreement($db, $user);
    } elseif ($method === 'GET') {
        getAgreement($db, $user);
    } else {
        Response::badRequest("Method not allowed");
    }
}

function signAgreement($db, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->application_id)) {
        Response::badRequest("application_id required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT aa.*, aa.adoption_request_id, po.id as user_id 
                   FROM adoption_applications aa
                   JOIN users po ON aa.applicant_id = po.id
                   WHERE aa.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->application_id]);
    $app = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$app || $app['user_id'] != $user['id']) {
        Response::forbidden("Not your application");
    }
    
    // Create agreement
    $terms = $data->terms ?? "Standard adoption agreement terms and conditions...";/* In real app, load from template */
    
    $insertQuery = "INSERT INTO adoption_agreements 
                   (adoption_request_id, application_id, agreement_type, terms,
                    adopter_signed, adopter_signed_at, adopter_ip_address, effective_date)
                   VALUES 
                   (:request_id, :app_id, :type, :terms,
                    TRUE, NOW(), :ip, CURDATE())";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'request_id' => $app['adoption_request_id'],
        'app_id' => $data->application_id,
        'type' => $data->agreement_type ?? 'standard',
        'terms' => $terms,
        'ip' => $_SERVER['REMOTE_ADDR'] ?? null
    ]);
    
    $agreementId = $db->lastInsertId();
    
    // Update application and request
    $updateApp = "UPDATE adoption_applications SET agreement_signed = TRUE, agreement_signed_at = NOW() WHERE id = :id";
    $stmt = $db->prepare($updateApp);
    $stmt->execute(['id' => $data->application_id]);
    
    $updateRequest = "UPDATE adoption_requests SET agreement_signed = TRUE WHERE id = :id";
    $stmt = $db->prepare($updateRequest);
    $stmt->execute(['id' => $app['adoption_request_id']]);
    
    // TODO: Generate PDF agreement
    
    Response::created([
        'agreement_id' => $agreementId,
        'message' => 'Agreement signed successfully'
    ]);
}

/**
 * POST-ADOPTION FOLLOW-UP
 */
function handleFollowup($db, $user, $method) {
    if ($method === 'POST') {
        scheduleFollowup($db, $user);
    } elseif ($method === 'GET') {
        getFollowups($db, $user);
    } elseif ($method === 'PUT') {
        completeFollowup($db, $user);
    } else {
        Response::badRequest("Method not allowed");
    }
}

function scheduleFollowup($db, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $required = ['adoption_request_id', 'pet_id', 'followup_type', 'contact_method'];
    $errors = Validator::validateRequired((array)$data, $required);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Calculate scheduled date
    $scheduledDate = calculateFollowupDate($data->followup_type);
    
    $insertQuery = "INSERT INTO adoption_followups 
                   (adoption_request_id, pet_id, adopter_id, followup_type, 
                    scheduled_date, contact_method)
                   VALUES 
                   (:request_id, :pet_id, :adopter_id, :type, :date, :method)";
    
    // Get adopter_id from request
    $adopQuery = "SELECT requester_id FROM adoption_requests WHERE id = :id";
    $stmt = $db->prepare($adopQuery);
    $stmt->execute(['id' => $data->adoption_request_id]);
    $adopterId = $stmt->fetchColumn();
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'request_id' => $data->adoption_request_id,
        'pet_id' => $data->pet_id,
        'adopter_id' => $adopterId,
        'type' => $data->followup_type,
        'date' => $scheduledDate,
        'method' => $data->contact_method
    ]);
    
    Response::created([
        'followup_id' => $db->lastInsertId(),
        'scheduled_date' => $scheduledDate,
        'message' => 'Follow-up scheduled successfully'
    ]);
}

function calculateFollowupDate($type) {
    $now = new DateTime();
    switch ($type) {
        case '1_week':
            $now->modify('+1 week');
            break;
        case '1_month':
            $now->modify('+1 month');
            break;
        case '3_months':
            $now->modify('+3 months');
            break;
        case '6_months':
            $now->modify('+6 months');
            break;
        case '1_year':
            $now->modify('+1 year');
            break;
    }
    return $now->format('Y-m-d');
}

function getApplications($db, $user) {
    // Use user ID directly
    $applicantId = $user['id'];
    
    $query = "SELECT * FROM adoption_applications WHERE applicant_id = :id ORDER BY created_at DESC";
    $stmt = $db->prepare($query);
    $stmt->execute(['id' => $applicantId]);
    $applications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['applications' => $applications]);
}

function updateApplication($db, $user) {
    // Admin/staff can update application status and background check
    // Implementation similar to create
    Response::success(null, "Update not yet implemented");
}

function getAgreement($db, $user) {
    // Get agreement for viewing
    Response::success(null, "Get not yet implemented");
}

function getFollowups($db, $user) {
    // Get follow-up history
    Response::success(null, "Get not yet implemented");
}

function completeFollowup($db, $user) {
    // Mark follow-up as completed with assessment
    Response::success(null, "Complete not yet implemented");
}
?>
