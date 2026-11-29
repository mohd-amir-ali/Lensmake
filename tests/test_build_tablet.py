"""Offline checks for the toolchain metadata and integrity guards."""
import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest

spec=importlib.util.spec_from_file_location('tablet_builder',Path(__file__).resolve().parents[1]/'scripts/build_tablet.py')
builder=importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)

class BuildGuards(unittest.TestCase):
    def test_checksum_accepts_only_matching_bytes(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'archive';p.write_bytes(b'expected archive')
            builder.verify(p,hashlib.sha256(p.read_bytes()).hexdigest())
            with self.assertRaises(ValueError):builder.verify(p,'0'*64)
            with self.assertRaises(ValueError):builder.verify(p,'0','md5')

    def test_pinned_mac_sdk_is_selected(self):
        xml='''<repo><remotePackage path="cmdline-tools;19.0"><archives>
        <archive><host-os>linux</host-os><complete><url>wrong.zip</url></complete></archive>
        <archive><host-os>macosx</host-os><complete><url>commandlinetools-mac-13114758_latest.zip</url><checksum type="sha1">abc</checksum></complete></archive>
        </archives></remotePackage></repo>'''
        self.assertEqual(builder.android_archive(xml),('commandlinetools-mac-13114758_latest.zip','abc','sha1'))
        with self.assertRaises(ValueError):builder.android_archive(xml.replace('cmdline-tools;19.0','cmdline-tools;18.0'))
        with self.assertRaises(ValueError):builder.android_archive(xml.replace('commandlinetools-mac-13114758_latest.zip','../../wrong.zip'))

if __name__=='__main__':unittest.main()
