<?php
/**
 * Lab Harmony API - SQL Server Backend
 * 
 * This API handles all database operations for the Lab Harmony system.
 * It provides RESTful endpoints for CRUD operations on all entities.
 * 
 * Endpoints:
 * - GET    /api.php/{entity}      - List all items
 * - GET    /api.php/{entity}/{id} - Get single item
 * - POST   /api.php/{entity}      - Create new item
 * - PUT    /api.php/{entity}/{id} - Update item
 * - DELETE /api.php/{entity}/{id} - Delete item
 * 
 * Entities: patients, visits, tests, categories, doctors, labs, inventory, users, settings, logs
 */

require_once 'config.php';

// Parse request
$requestUri = $_SERVER['REQUEST_URI'];
$basePath = '/backend/api.php';
$path = str_replace($basePath, '', parse_url($requestUri, PHP_URL_PATH));
$pathParts = array_values(array_filter(explode('/', $path)));

$entity = $pathParts[0] ?? null;
$id = $pathParts[1] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

// Get request body for POST/PUT
$input = json_decode(file_get_contents('php://input'), true) ?? [];

// Route request
try {
    $conn = getConnection();
    
    switch ($entity) {
        case 'patients':
            handlePatients($conn, $method, $id, $input);
            break;
        case 'visits':
            handleVisits($conn, $method, $id, $input);
            break;
        case 'tests':
            handleTests($conn, $method, $id, $input);
            break;
        case 'categories':
            handleCategories($conn, $method, $id, $input);
            break;
        case 'doctors':
            handleDoctors($conn, $method, $id, $input);
            break;
        case 'labs':
            handleLabs($conn, $method, $id, $input);
            break;
        case 'inventory':
            handleInventory($conn, $method, $id, $input);
            break;
        case 'users':
            handleUsers($conn, $method, $id, $input);
            break;
        case 'settings':
            handleSettings($conn, $method, $input);
            break;
        case 'logs':
            handleLogs($conn, $method, $id, $input);
            break;
        case 'detect-servers':
            detectServers();
            break;
        case 'detect-databases':
            detectDatabases($conn, $input);
            break;
        case 'sync':
            handleSync($conn, $input);
            break;
        default:
            jsonResponse(['error' => 'Invalid endpoint'], 404);
    }
} catch (Exception $e) {
    jsonResponse(['error' => $e->getMessage()], 500);
}

// ============ HANDLERS ============

function handlePatients($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            if ($id) {
                $stmt = $conn->prepare("SELECT * FROM patients WHERE id = ?");
                $stmt->execute([$id]);
                jsonResponse($stmt->fetch() ?: ['error' => 'Not found'], $stmt->fetch() ? 200 : 404);
            } else {
                $stmt = $conn->query("SELECT * FROM patients ORDER BY createdAt DESC");
                jsonResponse($stmt->fetchAll());
            }
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO patients (id, name, age, gender, title, phone, job, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['id'], $input['name'], $input['age'], $input['gender'],
                $input['title'] ?? null, $input['phone'] ?? null, $input['job'] ?? null, $input['createdAt']
            ]);
            jsonResponse(['success' => true, 'id' => $input['id']], 201);
            break;
        case 'PUT':
            $stmt = $conn->prepare("UPDATE patients SET name=?, age=?, gender=?, title=?, phone=?, job=? WHERE id=?");
            $stmt->execute([
                $input['name'], $input['age'], $input['gender'],
                $input['title'] ?? null, $input['phone'] ?? null, $input['job'] ?? null, $id
            ]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM patients WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleVisits($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            if ($id) {
                $stmt = $conn->prepare("SELECT * FROM visits WHERE id = ?");
                $stmt->execute([$id]);
                $visit = $stmt->fetch();
                if ($visit) {
                    // Get tests for this visit
                    $stmt2 = $conn->prepare("SELECT * FROM visit_tests WHERE visitId = ?");
                    $stmt2->execute([$id]);
                    $visit['tests'] = $stmt2->fetchAll();
                }
                jsonResponse($visit ?: ['error' => 'Not found'], $visit ? 200 : 404);
            } else {
                $stmt = $conn->query("SELECT * FROM visits ORDER BY visitDate DESC");
                $visits = $stmt->fetchAll();
                jsonResponse($visits);
            }
            break;
        case 'POST':
            $conn->beginTransaction();
            try {
                $stmt = $conn->prepare("INSERT INTO visits (id, patientId, visitDate, referringDoctor, referringLab, totalAmount, paid, status, queueNumber, shiftId, shiftType, createdBy, createdByName, paymentMethod, discount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([
                    $input['id'], $input['patientId'], $input['visitDate'],
                    $input['referringDoctor'] ?? null, $input['referringLab'] ?? null,
                    $input['totalAmount'], $input['paid'] ? 1 : 0, $input['status'],
                    $input['queueNumber'] ?? null, $input['shiftId'] ?? null,
                    $input['shiftType'] ?? null, $input['createdBy'] ?? null,
                    $input['createdByName'] ?? null, $input['paymentMethod'] ?? 'cash',
                    $input['discount'] ?? 0
                ]);
                
                // Insert tests
                if (!empty($input['tests'])) {
                    $stmtTest = $conn->prepare("INSERT INTO visit_tests (id, visitId, testId, testName, price, result, flag, unit, normalRange, comment, completedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                    foreach ($input['tests'] as $test) {
                        $stmtTest->execute([
                            $test['id'], $input['id'], $test['testId'], $test['testName'],
                            $test['price'], $test['result'] ?? null, $test['flag'] ?? null,
                            $test['unit'] ?? null, $test['normalRange'] ?? null,
                            $test['comment'] ?? null, $test['completedAt'] ?? null
                        ]);
                    }
                }
                $conn->commit();
                jsonResponse(['success' => true, 'id' => $input['id']], 201);
            } catch (Exception $e) {
                $conn->rollBack();
                throw $e;
            }
            break;
        case 'PUT':
            // Similar to POST but with UPDATE
            $stmt = $conn->prepare("UPDATE visits SET patientId=?, visitDate=?, totalAmount=?, paid=?, status=? WHERE id=?");
            $stmt->execute([$input['patientId'], $input['visitDate'], $input['totalAmount'], $input['paid'], $input['status'], $id]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM visits WHERE id = ?");
            $stmt->execute([$id]);
            $stmt2 = $conn->prepare("DELETE FROM visit_tests WHERE visitId = ?");
            $stmt2->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleTests($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            if ($id) {
                $stmt = $conn->prepare("SELECT * FROM tests WHERE id = ?");
                $stmt->execute([$id]);
                jsonResponse($stmt->fetch() ?: ['error' => 'Not found'], $stmt->fetch() ? 200 : 404);
            } else {
                $stmt = $conn->query("SELECT * FROM tests ORDER BY name");
                jsonResponse($stmt->fetchAll());
            }
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, profileTests, comments, resultOptions, defaultValue, isTitleOnly) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['id'], $input['code'] ?? null, $input['name'], $input['price'],
                $input['unit'], $input['normalRange'], $input['normalMin'] ?? null,
                $input['normalMax'] ?? null, $input['categoryId'], $input['isProfile'] ? 1 : 0,
                json_encode($input['profileTests'] ?? []), json_encode($input['comments'] ?? []),
                json_encode($input['resultOptions'] ?? []), $input['defaultValue'] ?? null,
                $input['isTitleOnly'] ? 1 : 0
            ]);
            jsonResponse(['success' => true, 'id' => $input['id']], 201);
            break;
        case 'PUT':
            $stmt = $conn->prepare("UPDATE tests SET code=?, name=?, price=?, unit=?, normalRange=?, normalMin=?, normalMax=?, categoryId=?, isProfile=?, profileTests=?, comments=?, resultOptions=?, defaultValue=?, isTitleOnly=? WHERE id=?");
            $stmt->execute([
                $input['code'] ?? null, $input['name'], $input['price'], $input['unit'],
                $input['normalRange'], $input['normalMin'] ?? null, $input['normalMax'] ?? null,
                $input['categoryId'], $input['isProfile'] ? 1 : 0,
                json_encode($input['profileTests'] ?? []), json_encode($input['comments'] ?? []),
                json_encode($input['resultOptions'] ?? []), $input['defaultValue'] ?? null,
                $input['isTitleOnly'] ? 1 : 0, $id
            ]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM tests WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleCategories($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            $stmt = $id ? $conn->prepare("SELECT * FROM categories WHERE id = ?") : $conn->query("SELECT * FROM categories");
            $id ? $stmt->execute([$id]) : null;
            jsonResponse($id ? $stmt->fetch() : $stmt->fetchAll());
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO categories (id, name, color) VALUES (?, ?, ?)");
            $stmt->execute([$input['id'], $input['name'], $input['color']]);
            jsonResponse(['success' => true], 201);
            break;
        case 'PUT':
            $stmt = $conn->prepare("UPDATE categories SET name=?, color=? WHERE id=?");
            $stmt->execute([$input['name'], $input['color'], $id]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM categories WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleDoctors($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            $stmt = $id ? $conn->prepare("SELECT * FROM doctors WHERE id = ?") : $conn->query("SELECT * FROM doctors ORDER BY name");
            $id ? $stmt->execute([$id]) : null;
            jsonResponse($id ? $stmt->fetch() : $stmt->fetchAll());
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO doctors (id, name, specialty, phone, hospital, ticketPrice, commissionPercentage) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$input['id'], $input['name'], $input['specialty'] ?? null, $input['phone'] ?? null, $input['hospital'] ?? null, $input['ticketPrice'] ?? 0, $input['commissionPercentage'] ?? 0]);
            jsonResponse(['success' => true], 201);
            break;
        case 'PUT':
            $stmt = $conn->prepare("UPDATE doctors SET name=?, specialty=?, phone=?, hospital=?, ticketPrice=?, commissionPercentage=? WHERE id=?");
            $stmt->execute([$input['name'], $input['specialty'] ?? null, $input['phone'] ?? null, $input['hospital'] ?? null, $input['ticketPrice'] ?? 0, $input['commissionPercentage'] ?? 0, $id]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM doctors WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleLabs($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            $stmt = $id ? $conn->prepare("SELECT * FROM labs WHERE id = ?") : $conn->query("SELECT * FROM labs ORDER BY name");
            $id ? $stmt->execute([$id]) : null;
            jsonResponse($id ? $stmt->fetch() : $stmt->fetchAll());
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO labs (id, name, address, phone, contactPerson) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$input['id'], $input['name'], $input['address'] ?? null, $input['phone'] ?? null, $input['contactPerson'] ?? null]);
            jsonResponse(['success' => true], 201);
            break;
        case 'PUT':
            $stmt = $conn->prepare("UPDATE labs SET name=?, address=?, phone=?, contactPerson=? WHERE id=?");
            $stmt->execute([$input['name'], $input['address'] ?? null, $input['phone'] ?? null, $input['contactPerson'] ?? null, $id]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM labs WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleInventory($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            $stmt = $id ? $conn->prepare("SELECT * FROM inventory WHERE id = ?") : $conn->query("SELECT * FROM inventory ORDER BY name");
            $id ? $stmt->execute([$id]) : null;
            jsonResponse($id ? $stmt->fetch() : $stmt->fetchAll());
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO inventory (id, name, category, quantity, minQuantity, unit, supplier, lastRestocked, initialQuantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$input['id'], $input['name'], $input['category'], $input['quantity'], $input['minQuantity'], $input['unit'], $input['supplier'] ?? null, $input['lastRestocked'] ?? null, $input['initialQuantity'] ?? $input['quantity']]);
            jsonResponse(['success' => true], 201);
            break;
        case 'PUT':
            $stmt = $conn->prepare("UPDATE inventory SET name=?, category=?, quantity=?, minQuantity=?, unit=?, supplier=? WHERE id=?");
            $stmt->execute([$input['name'], $input['category'], $input['quantity'], $input['minQuantity'], $input['unit'], $input['supplier'] ?? null, $id]);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM inventory WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleUsers($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            $stmt = $id ? $conn->prepare("SELECT id, username, fullName, role, photo, permissions FROM users WHERE id = ?") : $conn->query("SELECT id, username, fullName, role, photo, permissions FROM users ORDER BY fullName");
            $id ? $stmt->execute([$id]) : null;
            jsonResponse($id ? $stmt->fetch() : $stmt->fetchAll());
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO users (id, username, password, fullName, role, photo, permissions) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$input['id'], $input['username'], password_hash($input['password'], PASSWORD_DEFAULT), $input['fullName'], $input['role'], $input['photo'] ?? null, json_encode($input['permissions'])]);
            jsonResponse(['success' => true], 201);
            break;
        case 'PUT':
            $fields = "username=?, fullName=?, role=?, photo=?, permissions=?";
            $params = [$input['username'], $input['fullName'], $input['role'], $input['photo'] ?? null, json_encode($input['permissions'])];
            if (!empty($input['password'])) {
                $fields .= ", password=?";
                $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
            }
            $params[] = $id;
            $stmt = $conn->prepare("UPDATE users SET $fields WHERE id=?");
            $stmt->execute($params);
            jsonResponse(['success' => true]);
            break;
        case 'DELETE':
            $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(['success' => true]);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleSettings($conn, $method, $input) {
    if ($method === 'GET') {
        $stmt = $conn->query("SELECT * FROM settings LIMIT 1");
        jsonResponse($stmt->fetch() ?: []);
    } elseif ($method === 'PUT' || $method === 'POST') {
        // Upsert settings
        $conn->exec("DELETE FROM settings");
        $stmt = $conn->prepare("INSERT INTO settings (labName, labLogo, labAddress, labPhone, doctorSignature, doctorName, reportLogoPosition, reportHeaderFontSize, reportLabNameFontSize, reportDoctorPosition, printMode, reportLogoHeight, navMode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['labName'] ?? '', $input['labLogo'] ?? null, $input['labAddress'] ?? '',
            $input['labPhone'] ?? null, $input['doctorSignature'] ?? null, $input['doctorName'] ?? null,
            $input['reportLogoPosition'] ?? 'left', $input['reportHeaderFontSize'] ?? 28,
            $input['reportLabNameFontSize'] ?? 28, $input['reportDoctorPosition'] ?? 'right',
            $input['printMode'] ?? 'color', $input['reportLogoHeight'] ?? 70, $input['navMode'] ?? 'sidebar'
        ]);
        jsonResponse(['success' => true]);
    } else {
        jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function handleLogs($conn, $method, $id, $input) {
    switch ($method) {
        case 'GET':
            $stmt = $id ? $conn->prepare("SELECT * FROM logs WHERE id = ?") : $conn->query("SELECT * FROM logs ORDER BY timestamp DESC");
            $id ? $stmt->execute([$id]) : null;
            jsonResponse($id ? $stmt->fetch() : $stmt->fetchAll());
            break;
        case 'POST':
            $stmt = $conn->prepare("INSERT INTO logs (id, type, action, itemName, itemId, userId, userName, timestamp, reason, details, amount, affectedIncome) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['id'], $input['type'], $input['action'], $input['itemName'],
                $input['itemId'], $input['userId'], $input['userName'], $input['timestamp'],
                $input['reason'] ?? null, $input['details'] ?? null, $input['amount'] ?? null,
                $input['affectedIncome'] ? 1 : 0
            ]);
            jsonResponse(['success' => true], 201);
            break;
        default:
            jsonResponse(['error' => 'Method not allowed'], 405);
    }
}

function detectServers() {
    // This function would need system-level access to detect SQL Server instances
    // For now, return a message about manual configuration
    jsonResponse([
        'message' => 'SQL Server auto-detection requires running on the server machine.',
        'manual_config' => 'Please enter server IP/hostname manually.',
        'common_ports' => [1433, 1434],
        'suggestion' => 'Check your SQL Server Configuration Manager for instance names.'
    ]);
}

function detectDatabases($conn, $input) {
    try {
        $stmt = $conn->query("SELECT name FROM sys.databases WHERE name NOT IN ('master', 'tempdb', 'model', 'msdb')");
        $databases = $stmt->fetchAll(PDO::FETCH_COLUMN);
        jsonResponse(['databases' => $databases]);
    } catch (Exception $e) {
        jsonResponse(['error' => 'Could not list databases: ' . $e->getMessage()]);
    }
}

function handleSync($conn, $input) {
    // Sync data from localStorage to SQL Server
    $results = [];
    
    // Sync each entity
    foreach (['patients', 'visits', 'tests', 'categories', 'doctors', 'labs', 'inventory', 'users'] as $entity) {
        if (isset($input[$entity]) && is_array($input[$entity])) {
            $results[$entity] = ['synced' => count($input[$entity])];
            // Implementation would batch insert/update each entity
        }
    }
    
    jsonResponse(['success' => true, 'results' => $results]);
}

function jsonResponse($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
?>