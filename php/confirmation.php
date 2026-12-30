<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = htmlspecialchars($_POST["name"]);
    $email = htmlspecialchars($_POST["email"]);
    $message = htmlspecialchars($_POST["message"]);

    // Email sending or database storing logic goes here

    // Redirect to confirmation page after processing
    header("Location: contact confirmation.html");
    exit();
}
?>
