package data
{
   public final class PoseData
   {
      
      public static const MAX_BONE_JOINTS:uint = 25;
      
      public var sexType:Boolean;
      
      public var bits:uint;
      
      public var xyaList:Array;
      
      private var _left:String;
      
      public function PoseData(param1:String)
      {
         super();
         this.sexType = true;
         this.bits = 0;
         this.xyaList = [];
         this._left = null;
         this.parse(param1);
      }
      
      public function tellSex() : Boolean
      {
         if(this.xyaList.length == 0)
         {
            return true;
         }
         var _loc1_:SpaceTransform = this.xyaList[0];
         var _loc2_:SpaceTransform = this.xyaList[1];
         var _loc3_:Number = (_loc1_.x - _loc2_.x) * (_loc1_.x - _loc2_.x) + (_loc1_.y - _loc2_.y) * (_loc1_.y - _loc2_.y);
         if(_loc3_ >= 400)
         {
            return false;
         }
         return true;
      }
      
      private function parse(param1:String) : void
      {
         if(param1 == null || param1 == "")
         {
            return;
         }
         var _loc2_:Array = param1.split(BoneString.SEP1);
         var _loc3_:int = int(_loc2_.length);
         if(_loc2_ != null && _loc3_ >= 2)
         {
            if(_loc2_[0].charAt(0) != BoneString.FLAG)
            {
               return;
            }
            this.parseArmsZ(_loc2_[0].charAt(1));
            this.parseBoneStr(_loc2_[1] as String);
            if(_loc3_ == 3)
            {
               this._left = _loc2_[2];
            }
         }
      }
      
      public function parseArmsZ(param1:String) : void
      {
         this.bits = parseInt(param1,16) as uint;
      }
      
      public function parseBoneStr(param1:String) : void
      {
         if(param1 == null || param1 == "")
         {
            return;
         }
         var _loc2_:Array = param1.split(BoneString.SEP2);
         if(_loc2_ == null)
         {
            return;
         }
         var _loc3_:int = Math.floor(_loc2_.length / 3) as int;
         if(_loc3_ < MAX_BONE_JOINTS)
         {
            return;
         }
         var _loc4_:SpaceTransform = null;
         this.xyaList.splice(0);
         var _loc5_:int = 0;
         while(_loc5_ < _loc3_ * 3)
         {
            _loc4_ = new SpaceTransform(_loc2_[_loc5_],_loc2_[_loc5_ + 1],_loc2_[_loc5_ + 2]);
            this.xyaList.push(_loc4_);
            _loc5_ += 3;
         }
      }
      
      public function get leftString() : String
      {
         return this._left;
      }
      
      public function toString() : String
      {
         var _loc1_:String = BoneString.FLAG;
         _loc1_ += this.bits.toString(16);
         _loc1_ += BoneString.SEP1;
         var _loc2_:SpaceTransform = null;
         var _loc3_:int = int(this.xyaList.length);
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            _loc2_ = this.xyaList[_loc4_] as SpaceTransform;
            if(_loc4_ == _loc3_ - 1)
            {
               _loc1_ += _loc2_.toXYA();
            }
            else
            {
               _loc1_ += _loc2_.toXYA() + BoneString.SEP2;
            }
            _loc4_++;
         }
         return _loc1_;
      }
   }
}

