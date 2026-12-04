import json
import os
import tempfile
import unittest

import demo_video_lib as lib


class PromptTests(unittest.TestCase):
    def test_side_and_front_camera(self):
        side = lib.build_prompt("STYLE.", "squat", "side")
        front = lib.build_prompt("STYLE.", "squat", "front")
        self.assertIn("Side-on camera", side)
        self.assertIn("Front-facing camera", front)
        self.assertTrue(side.startswith("STYLE."))


class PlanTests(unittest.TestCase):
    def test_skips_done_and_keeps_order(self):
        self.assertEqual(lib.plan_jobs(["a", "b", "c"], {"b"}), ["a", "c"])

    def test_nothing_done(self):
        self.assertEqual(lib.plan_jobs(["a"], set()), ["a"])


class PoseTests(unittest.TestCase):
    def full(self):
        return {i: 0.9 for pair in lib.CORE_LANDMARK_PAIRS for i in pair}

    def test_full_body_passes(self):
        self.assertEqual(lib.pose_ratio([self.full()] * 10), 1.0)

    def test_one_side_per_pair_is_enough(self):
        vis = {11: 0.9, 23: 0.9, 25: 0.9, 27: 0.9}  # chỉ bên trái
        self.assertEqual(lib.pose_ratio([vis]), 1.0)

    def test_low_visibility_counts_as_missing(self):
        vis = {i: 0.4 for pair in lib.CORE_LANDMARK_PAIRS for i in pair}
        self.assertEqual(lib.pose_ratio([vis]), 0.0)

    def test_empty(self):
        self.assertEqual(lib.pose_ratio([]), 0.0)


class MotionTests(unittest.TestCase):
    def test_static_clip_is_zero(self):
        frame = [100.0] * 50
        self.assertEqual(lib.motion_score([frame, frame, frame]), 0.0)

    def test_moving_clip_scores_above_threshold(self):
        a = [100.0] * 50
        b = [110.0] * 50
        self.assertGreater(lib.motion_score([a, b, a, b]), lib.MIN_MOTION)

    def test_too_few_frames(self):
        self.assertEqual(lib.motion_score([[1.0]]), 0.0)


class AcceptTests(unittest.TestCase):
    def test_good_clip(self):
        self.assertEqual(lib.accept_clip(1.0, 5.0, 100.0), (True, "đạt"))

    def test_dark(self):
        self.assertFalse(lib.accept_clip(1.0, 5.0, 2.0)[0])

    def test_static(self):
        ok, reason = lib.accept_clip(1.0, 0.1, 100.0)
        self.assertFalse(ok)
        self.assertIn("đứng yên", reason)

    def test_missing_joints(self):
        ok, reason = lib.accept_clip(0.3, 5.0, 100.0)
        self.assertFalse(ok)
        self.assertIn("thiếu khớp", reason)


class ManifestTests(unittest.TestCase):
    def test_update_does_not_mutate_input(self):
        m = {"squat": {"status": "failed"}}
        new = lib.update_manifest(m, "squat", "passed", 42, "đạt", 500_000)
        self.assertEqual(m, {"squat": {"status": "failed"}})
        self.assertEqual(new["squat"], {"status": "passed", "seed": 42, "reason": "đạt", "sizeBytes": 500000})

    def test_is_done_only_for_passed(self):
        m = {"a": {"status": "passed"}, "b": {"status": "failed"}}
        self.assertTrue(lib.is_done(m, "a"))
        self.assertFalse(lib.is_done(m, "b"))
        self.assertFalse(lib.is_done(m, "c"))


class PromptFileTests(unittest.TestCase):
    def test_prompts_file_matches_app_exercises(self):
        here = os.path.dirname(__file__)
        data = lib.load_prompts(os.path.join(here, "prompts.json"))
        repo = os.path.join(here, "..", "..", "src", "data", "exercises.ts")
        with open(repo, encoding="utf-8") as f:
            text = f.read()
        import re
        app_ids = set(re.findall(r'id: "([a-z0-9-]+)", nameVi', text))
        self.assertEqual(set(data["exercises"].keys()), app_ids)

    def test_rejects_missing_keys(self):
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
            json.dump({"style": "x"}, f)
        with self.assertRaises(ValueError):
            lib.load_prompts(f.name)


if __name__ == "__main__":
    unittest.main()
