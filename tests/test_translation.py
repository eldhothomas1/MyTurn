import json
import threading
import unittest
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
from unittest.mock import patch

from serve import PracticeHandler, translate


class TranslationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), PracticeHandler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.server_close)
        cls.addClassCleanup(cls.server.shutdown)

    def post(self, body, origin=None):
        port = self.server.server_port
        connection = HTTPConnection("127.0.0.1", port, timeout=3)
        self.addCleanup(connection.close)
        headers = {"Content-Type": "application/json", "Origin": origin or f"http://127.0.0.1:{port}"}
        connection.request("POST", "/api/translate", json.dumps(body), headers)
        response = connection.getresponse()
        return response.status, json.loads(response.read())

    @patch("serve.HTTPConnection")
    def test_model_response(self, connection):
        example = {"ml": "നാളെ കാണാം.", "hint": "Naale kaanaam."}
        client = connection.return_value
        response = client.getresponse.return_value
        response.status = 200
        response.read.return_value = json.dumps({"message": {"content": json.dumps(example)}}).encode()
        self.assertEqual(translate("See you tomorrow.", "School"), example)
        connection.assert_called_once_with("127.0.0.1", 11434, timeout=60)
        body = json.loads(client.request.call_args.args[2])
        self.assertEqual(json.loads(body["messages"][1]["content"])["scene"], "School")

    @patch("serve.HTTPConnection")
    def test_wrong_script(self, connection):
        response = connection.return_value.getresponse.return_value
        response.status = 200
        content = json.dumps({"ml": "Hello", "hint": "Hello"})
        response.read.return_value = json.dumps({"message": {"content": content}}).encode()
        with self.assertRaises(ValueError):
            translate("Hello", "")

    @patch("serve.translate")
    def test_rejects_invalid_requests_before_inference(self, model):
        for body in [{}, [], {"english": " "}, {"english": "x" * 201}, {"english": 1}]:
            self.assertEqual(self.post(body)[0], 400)
        self.assertEqual(self.post({"english": "Hi"}, "https://example.org")[0], 403)
        model.assert_not_called()

    @patch("serve.translate")
    def test_returns_only_reply_and_context_to_model(self, model):
        model.return_value = {"ml": "ശരി", "hint": "Sheri"}
        status, result = self.post({"english": " Okay ", "scene": " Dinner ", "clip": "ignored"})
        self.assertEqual((status, result), (200, model.return_value))
        model.assert_called_once_with("Okay", "Dinner")

    @patch("serve.translate")
    def test_model_errors(self, model):
        model.side_effect = [ConnectionRefusedError(), ValueError()]
        self.assertEqual(self.post({"english": "Okay"})[0], 503)
        self.assertEqual(self.post({"english": "Okay"})[0], 502)

    def test_practice_page_and_scripts(self):
        for path in ["/practice/", "/practice/phrasebook.js", "/practice/practice.js"]:
            connection = HTTPConnection("127.0.0.1", self.server.server_port, timeout=3)
            self.addCleanup(connection.close)
            connection.request("GET", path)
            response = connection.getresponse()
            self.assertEqual(response.status, 200)
            self.assertTrue(response.read())
