from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("core", "0002_factoryimage"),
    ]

    operations = [
        migrations.AddField(
            model_name="contactmessage",
            name="is_read",
            field=models.BooleanField(db_index=True, default=False),
        ),
    ]
